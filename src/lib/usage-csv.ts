import { MODELS } from "./catalog/models.ts";
import { CACHE_HIT_RATE } from "./engine/cost.ts";
import type { InferableField } from "./intake/schema.ts";
import { cachesByDefault, MAX_LINES, type WorkloadLine } from "./workload.ts";

export const MAX_CSV_BYTES = 5_000_000;
/** Used only when the file has no request count. Totals, and so the cost, stay as exported. */
const ASSUMED_INPUT_PER_REQUEST = 5_000;
const DAY = 86_400_000;

/**
 * Neither console documents its CSV headers, so each column is found by any of
 * several names, including the ones the providers use in their usage APIs.
 */
const COLUMNS = {
  model: ["model", "model_version", "model_name", "model_id"],
  date: ["start_time_iso", "start_time", "usage_date_utc", "usage_date", "date", "starting_at", "day"],
  requests: ["num_model_requests", "requests", "request_count", "num_requests", "n_requests"],
  input: ["input_tokens", "total_input_tokens", "prompt_tokens", "usage_input_tokens"],
  uncached: ["usage_input_tokens_no_cache", "input_tokens_no_cache", "uncached_input_tokens", "input_uncached_tokens"],
  cacheRead: ["input_cached_tokens", "cached_input_tokens", "usage_input_tokens_cache_read", "input_tokens_cache_read", "cache_read_input_tokens"],
  cacheWrite: [
    "cache_creation_input_tokens", "input_tokens_cache_write",
    "usage_input_tokens_cache_write_5m", "usage_input_tokens_cache_write_1h", "input_tokens_cache_write_5m", "input_tokens_cache_write_1h",
  ],
  output: ["output_tokens", "total_output_tokens", "completion_tokens", "usage_output_tokens"],
  batch: ["batch", "is_batch", "usage_type", "service_tier"],
} as const;

export interface ImportedLine {
  line: WorkloadLine;
  inferred: InferableField[];
}
export type CsvResult =
  | { ok: true; lines: ImportedLine[]; days: number | null; unknownModels: string[]; dropped: number }
  | { ok: false; error: string };

/** Splits CSV text into rows, including quoted cells that hold commas, quotes, or line breaks. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const endRow = () => {
    row.push(cell);
    if (row.some((c) => c.trim())) rows.push(row);
    row = [];
    cell = "";
  };
  for (let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") endRow();
    else if (c !== "\r") cell += c;
  }
  endRow();
  return rows;
}

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const BY_NAME = new Map(MODELS.map((m) => [squash(m.id), m.id]));

/** Matches exported names such as "gpt-4o-2024-08-06" to the catalog. Never falls back to a similar model. */
export function matchModel(name: string): WorkloadLine["modelId"] | undefined {
  const base = name.trim().replace(/^.*\//, "").replace(/-(\d{4}-\d{2}-\d{2}|\d{8}|latest)$/i, "");
  return BY_NAME.get(squash(base)) as WorkloadLine["modelId"] | undefined;
}

function toTime(value: string): number {
  return /^\d{9,10}$/.test(value) ? Number(value) * 1000 : Date.parse(value);
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function importUsage(text: string): CsvResult {
  const [header, ...rows] = parseCsv(text);
  const names = (header ?? []).map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_"));
  const find = (column: keyof typeof COLUMNS) => COLUMNS[column].map((n) => names.indexOf(n)).filter((i) => i >= 0);
  const at = Object.fromEntries(Object.keys(COLUMNS).map((k) => [k, find(k as keyof typeof COLUMNS)])) as Record<keyof typeof COLUMNS, number[]>;

  if (!at.model.length || !at.output.length || !(at.input.length || at.uncached.length))
    return { ok: false, error: "We could not find the model, input token, and output token columns in this file. Export usage data, not cost data, and group it by model." };

  const totals = new Map<WorkloadLine["modelId"], { requests: number; input: number; output: number; cached: number; batched: number }>();
  const unknown = new Set<string>();
  let first = Infinity;
  let last = -Infinity;

  for (const row of rows) {
    const sum = (columns: readonly number[]) =>
      columns.reduce((n, i) => n + (Number((row[i] ?? "").replaceAll(",", "")) || 0), 0);
    const one = (column: keyof typeof COLUMNS) => sum(at[column].slice(0, 1));
    const cached = one("cacheRead");
    const input = at.uncached.length ? one("uncached") + cached + sum(at.cacheWrite) : one("input");
    const output = one("output");
    const time = toTime((row[at.date[0] ?? -1] ?? "").trim());
    // Quiet days count towards the period even though they add no usage.
    if (Number.isFinite(time)) {
      first = Math.min(first, time);
      last = Math.max(last, time);
    }
    if (input + output <= 0) continue;
    const name = (row[at.model[0] ?? -1] ?? "").trim();
    const modelId = matchModel(name);
    if (!modelId) {
      unknown.add(name || "(no model name)");
      continue;
    }
    const t = totals.get(modelId) ?? { requests: 0, input: 0, output: 0, cached: 0, batched: 0 };
    t.requests += one("requests");
    t.input += input;
    t.output += output;
    t.cached += Math.min(cached, input);
    if (/^(true|1|yes|batch)$/i.test((row[at.batch[0] ?? -1] ?? "").trim())) t.batched += input + output;
    totals.set(modelId, t);
  }

  const unknownModels = [...unknown];
  if (!totals.size)
    return {
      ok: false,
      error: unknownModels.length
        ? `We do not have prices for the models in this file: ${unknownModels.slice(0, 5).join(", ")}.`
        : "This file has no usage in it. Pick a date range with some activity and export again.",
    };

  const days = last >= first ? Math.floor(last / DAY) - Math.floor(first / DAY) + 1 : null;
  const perMonth = days ? 30 / days : 1;
  const ranked = [...totals].sort(([, a], [, b]) => b.input + b.output - a.input - a.output);

  const lines = ranked.slice(0, MAX_LINES).map(([modelId, t]): ImportedLine => {
    const counted = t.requests > 0;
    const requests = counted ? t.requests : Math.max(1, t.input / ASSUMED_INPUT_PER_REQUEST);
    const cachingInUse = t.cached > 0 || cachesByDefault(modelId);
    return {
      line: {
        modelId,
        requestsPerMonth: clamp(Math.round(requests * perMonth), 1, 1_000_000_000),
        inputTokens: clamp(Math.round(t.input / requests), 1, 1_000_000),
        outputTokens: clamp(Math.round(t.output / requests), 1, 200_000),
        task: "chat",
        quality: "good",
        // The engine counts 90% of the repeated part as cache hits, so work back from the hits.
        prefixPct: t.input ? Math.round(clamp((t.cached / t.input / CACHE_HIT_RATE) * 100, 0, 100)) : 0,
        deferrablePct: Math.round((t.batched / (t.input + t.output)) * 100),
        cachingInUse,
        batchInUse: t.batched > 0,
        allowRouting: true,
      },
      inferred: [
        ...(counted ? [] : (["requestsPerMonth", "inputTokens", "outputTokens"] as const)),
        "task",
        "quality",
        ...(t.cached > 0 ? [] : (["prefixPct"] as const)),
        ...(t.batched > 0 ? [] : (["deferrablePct"] as const)),
      ],
    };
  });
  return { ok: true, lines, days, unknownModels, dropped: ranked.length - lines.length };
}
