import { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it } from "vitest";
import { SCHEMA, type Db } from "@/lib/server/db";
import { allow, dailyCap, reserveSpend } from "@/lib/server/limits";

let db: Db;
beforeEach(async () => {
  const lite = new PGlite();
  db = { query: async <T>(sql: string, params: unknown[] = []) => (await lite.query<T>(sql, params)).rows };
  for (const statement of SCHEMA) await db.query(statement);
});

describe("abuse protection", () => {
  it("stops spending at the daily cap, even for parallel calls", async () => {
    const results = await Promise.all(Array.from({ length: 10 }, () => reserveSpend(db, 0.3, 1)));
    expect(results.filter(Boolean)).toHaveLength(3);
  });

  it("refuses a single call larger than the cap", async () => {
    expect(await reserveSpend(db, 2, 1)).toBe(false);
  });

  it("never lets configuration raise the cap above $5", () => {
    expect(dailyCap({ LLM_DAILY_CAP_USD: "500" })).toBe(5);
    expect(dailyCap({})).toBe(3);
    expect(dailyCap({ LLM_DAILY_CAP_USD: "oops" })).toBe(0);
  });

  it("blocks a key after its limit without affecting others", async () => {
    const hits = [];
    for (let i = 0; i < 3; i++) hits.push(await allow(db, "a", 2, 86_400));
    expect(hits).toEqual([true, true, false]);
    expect(await allow(db, "b", 2, 86_400)).toBe(true);
  });
});
