import "server-only";

export interface Db {
  query<T>(sql: string, params?: unknown[]): Promise<T[]>;
}

export const SCHEMA = [
  `create table if not exists reports (
    id text primary key,
    workload jsonb not null,
    result jsonb not null,
    prices_checked_on date not null,
    created_at timestamptz not null default now()
  )`,
  `create table if not exists leads (
    id bigint generated always as identity primary key,
    report_id text not null references reports(id),
    kind text not null,
    email text not null,
    company text,
    role text,
    spend_band text,
    monthly_savings numeric not null,
    created_at timestamptz not null default now(),
    unique (report_id, kind, email)
  )`,
  `create table if not exists rate_limits (
    key text not null,
    window_start timestamptz not null,
    hits integer not null,
    primary key (key, window_start)
  )`,
  `create table if not exists llm_spend (
    day date primary key,
    reserved_usd numeric not null
  )`,
  `create table if not exists events (
    id bigint generated always as identity primary key,
    name text not null,
    props jsonb not null,
    created_at timestamptz not null default now()
  )`,
];

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  let db: Db;
  if (url) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 5000 });
    pool.on("error", (e) => console.error("db: idle client error", e.message));
    db = { query: async <T>(sql: string, params: unknown[] = []) => (await pool.query(sql, params)).rows as T[] };
  } else if (process.env.NODE_ENV !== "production" || process.env.ALLOW_EMBEDDED_DB === "1") {
    const { PGlite } = await import("@electric-sql/pglite");
    const { mkdirSync } = await import("node:fs");
    mkdirSync(".data", { recursive: true });
    const lite = new PGlite(".data/pg");
    db = { query: async <T>(sql: string, params: unknown[] = []) => (await lite.query<T>(sql, params)).rows };
  } else {
    throw new Error("DATABASE_URL is required in production");
  }
  for (const statement of SCHEMA) await db.query(statement);
  return db;
}

// Kept on globalThis so development reloads reuse one connection.
const store = globalThis as typeof globalThis & { tokentrimDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  store.tokentrimDb ??= connect().catch((error: unknown) => {
    store.tokentrimDb = undefined;
    throw error;
  });
  return store.tokentrimDb;
}
