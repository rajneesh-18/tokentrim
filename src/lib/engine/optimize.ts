import { getModel, MODELS, PROVIDERS, type Model } from "../catalog/models.ts";
import { TASKS, tierFor, tierName, WORST_TIER, type TaskType, type Tier } from "../catalog/tiers.ts";
import { day, usd } from "../format.ts";
import type { Workload, WorkloadLine } from "../workload.ts";
import { canCache, monthlyCost, type LeverState } from "./cost.ts";

export const LEVERS = ["downgrade", "routing", "caching", "batch"] as const;
export type Lever = (typeof LEVERS)[number];

/** Meterline's committed-capacity discount, per the brief: a flat 20% off list price. */
export const COMMIT_DISCOUNT = 0.2;

/** A migration has a cost, so a switch must clearly beat staying put. */
export const MIN_SWITCH_SAVING = { share: 0.1, usd: 10 };

/**
 * Share of requests assumed easy enough for a small model. RouteLLM reports
 * matching 95% of GPT-4 quality at 35% to 85% lower cost depending on the
 * benchmark. We assume less than that, and least where one error compounds.
 */
export const EASY_SHARE: Record<TaskType, number> = {
  chat: 0.4,
  classification: 0.5,
  summarisation: 0.4,
  rag: 0.3,
  code: 0.25,
  agentic: 0.15,
};

export interface ModelOption {
  modelId: string;
  tier: Tier;
  monthlyCost: number;
  tradeOff: string;
  recommended: boolean;
}

export interface LineResult {
  line: WorkloadLine;
  currentCost: number;
  optimisedCost: number;
  savings: number;
  targetModelId: string;
  routedModelId: string | null;
  levers: Record<Lever, number>;
  changes: string[];
  reason: string;
  options: ModelOption[];
}

export type Verdict = "large" | "moderate" | "efficient";

export interface Report {
  lines: LineResult[];
  currentCost: number;
  optimisedCost: number;
  monthlySavings: number;
  annualSavings: number;
  levers: Record<Lever, number>;
  /** Extra monthly saving from committed capacity, applied to what is left. Not part of the headline. */
  commitSavings: number;
  verdict: Verdict;
}

interface Plan {
  target: Model;
  routed: Model | null;
  cost: number;
  levers: Record<Lever, number>;
}

const noLevers = (): Record<Lever, number> => ({ downgrade: 0, routing: 0, caching: 0, batch: 0 });

function mixCost(target: Model, routed: Model | null, line: WorkloadLine, state: LeverState): number {
  const main = monthlyCost(target, line, state);
  if (!routed) return main;
  const easy = EASY_SHARE[line.task];
  return (1 - easy) * main + easy * monthlyCost(routed, line, state);
}

/**
 * Applies the levers in sequence. Each lever is credited only with the drop from
 * the state the previous levers left behind, so the parts always add up to the
 * total and no dollar is counted twice.
 */
function buildPlan(current: Model, target: Model, routed: Model | null, line: WorkloadLine): Plan {
  const levers = noLevers();
  const state: LeverState = { caching: line.cachingInUse, batch: line.batchInUse };
  let cost = monthlyCost(current, line, state);

  const step = (lever: Lever, next: number) => {
    levers[lever] = cost - next;
    cost = next;
  };
  step("downgrade", mixCost(target, null, line, state));
  let route: Model | null = null;
  if (routed && mixCost(target, routed, line, state) < cost) {
    route = routed;
    step("routing", mixCost(target, route, line, state));
  }
  for (const lever of ["caching", "batch"] as const) {
    const next = { ...state, [lever]: true };
    const nextCost = mixCost(target, route, line, next);
    if (nextCost < cost) {
      state[lever] = true;
      step(lever, nextCost);
    }
  }
  return { target, routed: route, cost, levers };
}

function eligibleModels(line: WorkloadLine, worstTier: number, excluded: ReadonlySet<string>): Model[] {
  return MODELS.filter((m) => {
    const tier = tierFor(m, line.task);
    return (
      !m.currentOnly &&
      !excluded.has(m.provider) &&
      tier !== null &&
      tier <= worstTier &&
      line.inputTokens + line.outputTokens <= m.context
    );
  });
}

const ALL_ON: LeverState = { caching: true, batch: true };
const cheapest = (models: Model[], line: WorkloadLine): Model | null =>
  models.reduce<Model | null>(
    (best, m) => (!best || monthlyCost(m, line, ALL_ON) < monthlyCost(best, line, ALL_ON) ? m : best),
    null,
  );

/** Among plans within 5% of the cheapest, prefer higher quality, then no provider change. */
function pickBest(plans: Plan[], line: WorkloadLine, current: Model): Plan | null {
  if (plans.length === 0) return null;
  const floor = Math.min(...plans.map((p) => p.cost));
  const rank = (p: Plan) => [
    tierFor(p.target, line.task) ?? 9,
    p.target.provider === current.provider ? 0 : 1,
    -(p.target.benchmarks?.intelligence ?? 0),
  ];
  return (
    plans
      .filter((p) => p.cost <= floor * 1.05)
      .sort((a, b) => {
        const [ra, rb] = [rank(a), rank(b)];
        const i = ra.findIndex((v, k) => v !== rb[k]);
        return i === -1 ? a.cost - b.cost : (ra[i] ?? 0) - (rb[i] ?? 0);
      })[0] ?? null
  );
}

function tradeOff(model: Model, current: Model, line: WorkloadLine): string {
  if (model.id === current.id && current.retires) return `Shuts down on ${day(current.retires.on)}.`;
  if (model.id === current.id) return "No migration and no change in quality.";
  const parts: string[] = [];
  const a = model.benchmarks?.intelligence;
  const b = current.benchmarks?.intelligence;
  if (a === undefined) parts.push("No general intelligence score published, so test it carefully");
  else if (b === undefined) parts.push(`Scores ${Math.round(a)} on the Intelligence Index; your current model is no longer ranked`);
  else {
    const gap = Math.round(b - a);
    parts.push(gap > 0 ? `${gap} ${gap === 1 ? "point" : "points"} lower on the Intelligence Index` : "Scores as high as your current model");
  }
  parts.push(model.provider === current.provider ? "same provider, same SDK" : `moves this traffic to ${PROVIDERS[model.provider].name}`);
  if (line.deferrablePct > 0 && !model.deferredMultiplier) parts.push("no batch discount");
  return `${parts.join("; ")}.`;
}

function chooseOptions(plans: Plan[], best: Plan, successor: Plan | null, line: WorkloadLine, current: Model): ModelOption[] {
  const byCost = [...plans].sort((a, b) => a.cost - b.cost);
  const chosen: Plan[] = [best];
  const add = (p: Plan | undefined) => {
    if (p && chosen.length < 3 && !chosen.some((c) => c.target.id === p.target.id)) chosen.push(p);
  };
  add(successor ?? undefined);
  // The three choices a buyer weighs: cheapest, least migration, highest quality for less.
  add(byCost.find((p) => p.target.provider === current.provider));
  add(
    [...plans]
      .filter((p) => p.cost < monthlyCost(current, line, { caching: line.cachingInUse, batch: line.batchInUse }))
      .sort((a, b) => (b.target.benchmarks?.intelligence ?? 0) - (a.target.benchmarks?.intelligence ?? 0))[0],
  );
  byCost.forEach(add);
  return chosen
    .sort((a, b) => a.cost - b.cost)
    .map((p) => ({
      modelId: p.target.id,
      tier: tierFor(p.target, line.task),
      monthlyCost: p.cost,
      tradeOff: tradeOff(p.target, current, line),
      recommended: p.target.id === (successor ?? best).target.id,
    }));
}

function explain(plan: Plan, successor: Plan | null, current: Model, line: WorkloadLine): { changes: string[]; reason: string } {
  const { target, routed, levers } = plan;
  const changes: string[] = [];
  if (target.id !== current.id) changes.push(`Move to ${target.name}`);
  if (routed) changes.push(`Route ${EASY_SHARE[line.task] * 100}% of requests to ${routed.name}`);
  if (levers.caching > 0) changes.push(target.cache?.automatic ? "Put the shared prefix first so it caches" : "Turn on prompt caching");
  if (levers.batch > 0) changes.push(target.provider === "deepseek" ? "Run deferrable requests off-peak" : "Send deferrable requests through batch");

  const task = TASKS[line.task].toLowerCase();
  if (current.retires && target.id === current.id) {
    const date = day(current.retires.on);
    changes.unshift(`Plan a move${successor ? ` to ${successor.target.name}` : ""} before ${date}`);
    const next = successor
      ? `${successor.target.name} is the best match we found for ${task}, at about ${usd(successor.cost)} a month.`
      : `We found no model that meets your ${task} requirement, so look at the rules you set.`;
    return { changes, reason: `${PROVIDERS[current.provider].name} shuts ${current.name} down on ${date}. Nothing that fits is cheaper. ${next}` };
  }
  if (changes.length === 0) return { changes: ["Keep it as it is"], reason: `We found no change worth making: nothing that meets your ${task} requirement is meaningfully cheaper.` };
  const top = LEVERS.reduce((a, b) => (levers[b] > levers[a] ? b : a));
  const reasons: Record<Lever, string> = {
    downgrade: `${target.name} is rated ${tierName(tierFor(target, line.task))} for ${task}, which meets your requirement at a lower token price.`,
    routing: `Easy requests do not need ${target.name}, and ${routed?.name ?? "a small model"} is rated ${tierName(routed ? tierFor(routed, line.task) : null)} for ${task}.`,
    caching: `${line.prefixPct}% of your input repeats, and cached tokens cost a fraction of the normal input price.`,
    batch: `${line.deferrablePct}% of these requests can wait, and ${PROVIDERS[target.provider].name} charges half price for them.`,
  };
  return { changes, reason: reasons[top] };
}

export function optimiseLine(line: WorkloadLine, excluded: ReadonlySet<string> = new Set()): LineResult {
  const current = getModel(line.modelId);
  const currentCost = monthlyCost(current, line, { caching: line.cachingInUse, batch: line.batchInUse });
  const small = line.allowRouting ? cheapest(eligibleModels(line, 3, excluded), line) : null;
  const planFor = (target: Model) => buildPlan(current, target, small && small.id !== target.id ? small : null, line);

  // Work on a model that is closing is wasted, so price it as it is today.
  const stay = current.retires ? buildPlan(current, current, null, line) : planFor(current);
  const candidates = eligibleModels(line, WORST_TIER[line.quality], excluded)
    .filter((m) => m.id !== current.id)
    .map(planFor);
  // A switch must be cheaper before any other lever is credited, and worth the work after all of them.
  // When the provider is closing the model, the work has to be done anyway, so any saving counts.
  const worthwhile = candidates.filter(
    (p) =>
      p.levers.downgrade > 0 &&
      (current.retires ? p.cost < stay.cost : stay.cost - p.cost >= Math.max(MIN_SWITCH_SAVING.usd, stay.cost * MIN_SWITCH_SAVING.share)),
  );
  const best = pickBest(worthwhile, line, current) ?? stay;
  // Staying is not an option for long when the provider has announced a shutdown.
  const successor = best === stay && current.retires ? pickBest(candidates, line, current) : null;
  return {
    line,
    currentCost,
    optimisedCost: best.cost,
    savings: currentCost - best.cost,
    targetModelId: best.target.id,
    routedModelId: best.routed?.id ?? null,
    levers: best.levers,
    ...explain(best, successor, current, line),
    options: chooseOptions(best === stay ? [stay, ...candidates] : candidates, best, successor, line, current),
  };
}

export function buildReport(workload: Workload): Report {
  const excluded = new Set<string>(workload.excludedProviders);
  const lines = workload.lines.map((l) => optimiseLine(l, excluded));
  const sum = (f: (r: LineResult) => number) => lines.reduce((t, r) => t + f(r), 0);
  const currentCost = sum((r) => r.currentCost);
  const optimisedCost = sum((r) => r.optimisedCost);
  const monthlySavings = currentCost - optimisedCost;
  const levers = noLevers();
  for (const lever of LEVERS) levers[lever] = sum((r) => r.levers[lever]);
  const efficient = monthlySavings < 50 || monthlySavings < currentCost * 0.05;
  return {
    lines,
    currentCost,
    optimisedCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    levers,
    commitSavings: optimisedCost * COMMIT_DISCOUNT,
    verdict: efficient ? "efficient" : monthlySavings > 1000 ? "large" : "moderate",
  };
}

/** True when the repeated prefix is too short for the target model to cache. */
export const prefixTooShort = (modelId: string, line: WorkloadLine): boolean =>
  line.prefixPct > 0 && !canCache(getModel(modelId), line);
