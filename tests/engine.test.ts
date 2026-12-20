import { describe, expect, it } from "vitest";
import { getModel } from "@/lib/catalog/models";
import { tierFor } from "@/lib/catalog/tiers";
import { monthlyCost, requestCost } from "@/lib/engine/cost";
import { buildReport, LEVERS, optimiseLine } from "@/lib/engine/optimize";
import type { WorkloadLine } from "@/lib/workload";

const line = (patch: Partial<WorkloadLine> = {}): WorkloadLine => ({
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 10_000,
  inputTokens: 10_000,
  outputTokens: 1_000,
  task: "chat",
  quality: "good",
  prefixPct: 0,
  deferrablePct: 0,
  cachingInUse: false,
  batchInUse: false,
  allowRouting: false,
  ...patch,
});
const off = { caching: false, batch: false };
const report = (...lines: WorkloadLine[]) => buildReport({ lines, excludedProviders: [] });

describe("cost of a line", () => {
  it("multiplies requests by input and output list prices", () => {
    // 10k requests x (10k x $8 + 1k x $40) / 1M
    expect(monthlyCost(getModel("gpt-6.3-astra"), line(), off)).toBeCloseTo(1200);
  });

  it("charges the long-prompt rate for the whole request above the threshold", () => {
    const cost = requestCost(getModel("claude-haiku-5.5"), line({ inputTokens: 100_001 }), { cached: false, deferred: false });
    expect(cost).toBeCloseTo((100_001 * 0.5 + 1_000 * 2.5) / 1e6);
  });

  it("prices cached input as 90% reads and 10% writes", () => {
    const cost = requestCost(getModel("claude-opus-5.5"), line({ prefixPct: 50 }), { cached: true, deferred: false });
    expect(cost).toBeCloseTo((5000 * 4 + 5000 * (0.9 * 0.2 + 0.1 * 5) + 1000 * 20) / 1e6);
  });

  it("does not cache a prefix below the model's minimum", () => {
    const short = line({ inputTokens: 2000, prefixPct: 10 });
    const model = getModel("claude-opus-5.5");
    expect(requestCost(model, short, { cached: true, deferred: false })).toBe(requestCost(model, short, { cached: false, deferred: false }));
  });

  it("does not stack cache and batch discounts where the provider does not", () => {
    const l = line({ prefixPct: 50 });
    const groq = getModel("gpt-oss-120b");
    expect(requestCost(groq, l, { cached: true, deferred: true })).toBeCloseTo(requestCost(groq, l, { cached: false, deferred: false }) / 2);
  });

  it("gives no batch discount where none is published", () => {
    const l = line({ deferrablePct: 100 });
    expect(monthlyCost(getModel("kimi-k3.1-pro"), l, { caching: false, batch: true })).toBe(monthlyCost(getModel("kimi-k3.1-pro"), l, off));
  });
});

describe("recommendations", () => {
  it("never double-counts: levers sum exactly to the saving", () => {
    const r = report(
      line({ prefixPct: 80, deferrablePct: 60, allowRouting: true }),
      line({ modelId: "claude-sonnet-5.5", task: "code", quality: "frontier", prefixPct: 70, deferrablePct: 30, allowRouting: true }),
    );
    expect(LEVERS.reduce((t, l) => t + r.levers[l], 0)).toBeCloseTo(r.monthlySavings, 8);
    expect(r.optimisedCost).toBeGreaterThan(0);
  });

  it("prices caching on the recommended model, not the one being replaced", () => {
    const l = line({ prefixPct: 80 });
    const r = optimiseLine(l);
    const target = getModel(r.targetModelId);
    expect(r.targetModelId).not.toBe(l.modelId);
    expect(r.levers.caching).toBeCloseTo(monthlyCost(target, l, off) - monthlyCost(target, l, { caching: true, batch: false }));
    const onOldModel = monthlyCost(getModel(l.modelId), l, off) - monthlyCost(getModel(l.modelId), l, { caching: true, batch: false });
    expect(r.levers.caching).toBeLessThan(onOldModel);
  });

  it("only moves frontier work to frontier-tier models", () => {
    for (const task of ["chat", "code", "agentic", "rag"] as const) {
      const r = optimiseLine(line({ task, quality: "frontier" }));
      expect(tierFor(getModel(r.targetModelId), task)).toBe(1);
      expect(r.routedModelId).toBeNull();
    }
  });

  it("respects excluded providers and context limits", () => {
    const r = optimiseLine(line({ quality: "cheapest", task: "classification" }), new Set(["openai", "anthropic"]));
    for (const o of r.options) expect(["openai", "anthropic"]).not.toContain(getModel(o.modelId).provider);
    const big = optimiseLine(line({ quality: "cheapest", task: "classification", inputTokens: 300_000 }));
    for (const o of big.options) expect(getModel(o.modelId).context).toBeGreaterThanOrEqual(301_000);
  });

  it("says an efficient setup is efficient", () => {
    const r = report(line({ modelId: "gpt-6-luna", quality: "cheapest", prefixPct: 50, cachingInUse: true }));
    expect(r.verdict).toBe("efficient");
    expect(r.lines[0]?.targetModelId).toBe("gpt-6-luna");
    expect(r.monthlySavings).toBe(0);
  });

  it("does not credit caching or batch that is already in use", () => {
    const r = report(line({ prefixPct: 80, deferrablePct: 100, cachingInUse: true, batchInUse: true }));
    expect(r.levers.caching).toBe(0);
    expect(r.levers.batch).toBe(0);
  });

  it("keeps Meterline's 20% out of the headline", () => {
    const r = report(line());
    expect(r.commitSavings).toBeCloseTo(r.optimisedCost * 0.2);
    expect(r.monthlySavings).toBeCloseTo(r.currentCost - r.optimisedCost);
  });

  it("never says to keep a model that is about to shut down", () => {
    // Too little to save for a normal switch, but this one has to happen anyway.
    const small = optimiseLine(line({ modelId: "gpt-4o", requestsPerMonth: 2000, inputTokens: 1000, outputTokens: 100 }));
    expect(small.targetModelId).not.toBe("gpt-4o");
    // Nothing frontier is cheaper than GPT-4o mini, so there is no saving to claim, only a move to plan.
    const dearer = optimiseLine(line({ modelId: "gpt-4o-mini", quality: "frontier", allowRouting: true }));
    expect(dearer.savings).toBeCloseTo(0);
    expect(dearer.changes[0]).toMatch(/^Plan a move to .+ before 14 January 2027$/);
    expect(dearer.options.find((o) => o.recommended)?.modelId).not.toBe("gpt-4o-mini");
  });

  it("never recommends a model that costs more, across a spread of inputs", () => {
    for (const modelId of ["gpt-4o-mini", "deepseek-flash", "claude-fable-5.2", "ministral-3-3b"])
      for (const task of ["classification", "code", "rag"] as const)
        for (const prefixPct of [0, 90])
          for (const deferrablePct of [0, 100]) {
            const r = optimiseLine(line({ modelId, task, prefixPct, deferrablePct, quality: "good", allowRouting: true }));
            expect(r.savings).toBeGreaterThanOrEqual(0);
            for (const lever of LEVERS) expect(r.levers[lever]).toBeGreaterThanOrEqual(0);
            expect(r.options.filter((o) => o.recommended)).toHaveLength(1);
          }
  });
});
