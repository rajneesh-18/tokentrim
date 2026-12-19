import { describe, expect, it } from "vitest";
import { getModel } from "@/lib/catalog/models";
import { monthlyCost } from "@/lib/engine/cost";
import { importUsage, matchModel, parseCsv } from "@/lib/usage-csv";
import { workloadSchema } from "@/lib/workload";

const imported = (csv: string) => {
  const result = importUsage(csv);
  if (!result.ok) throw new Error(result.error);
  return result;
};

describe("usage CSV import", () => {
  it("reads quoted cells, a byte order mark, and Windows line endings", () => {
    expect(parseCsv('\uFEFFa,b\r\n"x, ""y""","1\n2"\r\n')).toEqual([["a", "b"], ['x, "y"', "1\n2"]]);
  });

  it("adds up days per model and scales them to 30 days", () => {
    const { lines, days } = imported(
      "start_time_iso,model,num_model_requests,input_tokens,input_cached_tokens,output_tokens,batch\n" +
        "2026-12-01T00:00:00Z,gpt-4o-2024-08-06,100,200000,0,40000,false\n" +
        "2026-12-10T00:00:00Z,gpt-4o-2024-08-06,300,600000,0,120000,true\n",
    );
    expect(days).toBe(10);
    expect(lines[0]?.line).toMatchObject({ modelId: "gpt-4o", requestsPerMonth: 1200, inputTokens: 2000, outputTokens: 400, batchInUse: true, deferrablePct: 75 });
    expect(lines[0]?.inferred).toEqual(["task", "quality", "prefixPct"]);
    expect(workloadSchema.safeParse({ lines: lines.map((l) => l.line), excludedProviders: [] }).success).toBe(true);
  });

  it("keeps the same cost when the file has no request count, and marks the estimate", () => {
    const { lines } = imported(
      "usage_date_utc,model_version,usage_input_tokens_no_cache,usage_input_tokens_cache_read,usage_input_tokens_cache_write_5m,usage_output_tokens\n" +
        "2026-12-01,claude-haiku-4-5-20251001,30000000,0,0,6000000\n2026-12-30,claude-haiku-4-5-20251001,0,0,0,0\n",
    );
    const { line, inferred } = lines[0]!;
    const { input, output } = getModel("claude-haiku-4.5").rates;
    expect(inferred).toContain("requestsPerMonth");
    expect(monthlyCost(getModel(line.modelId), line, { caching: false, batch: false })).toBeCloseTo(30 * input + 6 * output, 2);
  });

  it("turns cached tokens back into a repeated share, with caching already in use", () => {
    const { lines } = imported("model,requests,uncached_input_tokens,cache_read_input_tokens,cache_creation_input_tokens,output_tokens\nclaude-sonnet-5-5,1000,4600000,4500000,900000,300000\n");
    expect(lines[0]?.line).toMatchObject({ inputTokens: 10_000, prefixPct: 50, cachingInUse: true });
  });

  it("names models it has no price for instead of swapping in a similar one", () => {
    expect(matchModel("gpt-4o-audio-preview")).toBeUndefined();
    expect(imported("model,requests,input_tokens,output_tokens\ngpt-4o,1,100,10\nmystery-1,1,100,10\n").unknownModels).toEqual(["mystery-1"]);
  });

  it("explains a cost export, an empty file, and a file with no usage", () => {
    for (const csv of ["", "date,amount\n2026-12-01,4\n", "model,input_tokens,output_tokens\ngpt-4o,0,0\n"]) expect(importUsage(csv).ok).toBe(false);
  });
});
