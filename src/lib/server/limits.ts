import "server-only";
import { createHash } from "node:crypto";
import type { Db } from "./db";

export const ABSOLUTE_CAP_USD = 5;

export function dailyCap(env: Record<string, string | undefined> = process.env): number {
  const n = Number(env.LLM_DAILY_CAP_USD || 3);
  return Number.isFinite(n) && n >= 0 ? Math.min(n, ABSOLUTE_CAP_USD) : 0;
}

/** Counts a hit and returns whether it is within the limit for the current fixed window. */
export async function allow(db: Db, key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const start = new Date(Math.floor(Date.now() / (windowSeconds * 1000)) * windowSeconds * 1000).toISOString();
  const [row] = await db.query<{ hits: number }>(
    `insert into rate_limits (key, window_start, hits) values ($1, $2, 1)
     on conflict (key, window_start) do update set hits = rate_limits.hits + 1
     returning hits`,
    [key, start],
  );
  // Cheap housekeeping on a small share of calls, so the table does not grow forever.
  if (Math.random() < 0.01) await db.query("delete from rate_limits where window_start < now() - interval '2 days'");
  return (row?.hits ?? Infinity) <= limit;
}

/**
 * Reserves the worst-case cost of a call before it is made, in one atomic
 * statement, so parallel requests cannot pass the cap together. Reservations
 * are never refunded: overcounting is the safe direction.
 */
export async function reserveSpend(db: Db, usd: number, cap: number): Promise<boolean> {
  if (!(usd > 0) || usd > cap) return false;
  const rows = await db.query(
    `insert into llm_spend (day, reserved_usd) values ((now() at time zone 'utc')::date, $1::numeric)
     on conflict (day) do update set reserved_usd = llm_spend.reserved_usd + $1::numeric
     where llm_spend.reserved_usd + $1::numeric <= $2::numeric
     returning day`,
    [usd.toFixed(8), cap],
  );
  return rows.length === 1;
}

export const hash = (value: string): string =>
  createHash("sha256").update(`${process.env.RATE_LIMIT_SALT ?? ""}:${value}`).digest("hex").slice(0, 32);

/** Vercel sets x-real-ip itself, so clients cannot spoof it there. */
export const clientKey = (headers: Headers): string =>
  hash(headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown");
