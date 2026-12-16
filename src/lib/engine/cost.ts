import type { Model, Rates } from "../catalog/models.ts";
import type { WorkloadLine } from "../workload.ts";

const PER = 1_000_000;

/**
 * Share of cacheable tokens that are read from cache; the rest pay the write
 * price. Real hit rates depend on traffic shape, so 90% is an assumption we show.
 */
export const CACHE_HIT_RATE = 0.9;

export interface LeverState {
  caching: boolean;
  batch: boolean;
}

export function ratesFor(model: Model, inputTokens: number): Rates {
  return model.longPrompt && inputTokens > model.longPrompt.above ? model.longPrompt.rates : model.rates;
}

export const prefixTokens = (line: WorkloadLine): number => line.inputTokens * (line.prefixPct / 100);

export function canCache(model: Model, line: WorkloadLine): boolean {
  const { cacheRead } = ratesFor(model, line.inputTokens);
  return model.cache !== undefined && cacheRead !== undefined && prefixTokens(line) >= model.cache.minTokens;
}

/** Cost in USD of one request. */
export function requestCost(model: Model, line: WorkloadLine, opts: { cached: boolean; deferred: boolean }): number {
  const rates = ratesFor(model, line.inputTokens);
  const multiplier = opts.deferred ? (model.deferredMultiplier ?? 1) : 1;
  const discountedByBatch = multiplier < 1;
  const cacheApplies = opts.cached && canCache(model, line) && (!discountedByBatch || model.cache?.stacksWithBatch === true);

  const prefix = cacheApplies ? prefixTokens(line) : 0;
  const prefixRate =
    CACHE_HIT_RATE * (rates.cacheRead ?? rates.input) + (1 - CACHE_HIT_RATE) * (rates.cacheWrite ?? rates.input);
  const input = (line.inputTokens - prefix) * rates.input + prefix * prefixRate;
  return ((input + line.outputTokens * rates.output) * multiplier) / PER;
}

/** Monthly cost in USD of a line served entirely by one model. */
export function monthlyCost(model: Model, line: WorkloadLine, state: LeverState): number {
  const deferredShare = state.batch ? line.deferrablePct / 100 : 0;
  const now = requestCost(model, line, { cached: state.caching, deferred: false });
  const later = requestCost(model, line, { cached: state.caching, deferred: true });
  return line.requestsPerMonth * ((1 - deferredShare) * now + deferredShare * later);
}
