import "server-only";
import { randomBytes } from "node:crypto";
import { cache } from "react";
import { CHECKED_ON } from "../catalog/models";
import { buildReport, type Report } from "../engine/optimize";
import type { Workload } from "../workload";
import { getDb } from "./db";

export interface SavedReport {
  id: string;
  report: Report;
  pricesCheckedOn: string;
}

export async function saveReport(workload: Workload): Promise<{ id: string; report: Report }> {
  const db = await getDb();
  const id = randomBytes(9).toString("base64url");
  const report = buildReport(workload);
  await db.query("insert into reports (id, workload, result, prices_checked_on) values ($1, $2, $3, $4)", [
    id,
    JSON.stringify(workload),
    JSON.stringify(report),
    CHECKED_ON,
  ]);
  return { id, report };
}

/** The result is stored, not recomputed, so a shared link keeps the numbers people saw. */
export const loadReport = cache(async (id: string): Promise<SavedReport | null> => {
  if (!/^[\w-]{12}$/.test(id)) return null;
  const db = await getDb();
  const [row] = await db.query<{ result: Report; checked: string }>(
    "select result, to_char(prices_checked_on, 'YYYY-MM-DD') as checked from reports where id = $1",
    [id],
  );
  return row ? { id, report: row.result, pricesCheckedOn: row.checked } : null;
});
