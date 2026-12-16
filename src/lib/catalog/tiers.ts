import type { Model } from "./models.ts";

export const TASKS = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
} as const;
export type TaskType = keyof typeof TASKS;

export const QUALITIES = {
  frontier: "Must stay frontier",
  good: "Good enough is fine",
  cheapest: "Cheapest that works",
} as const;
export type Quality = keyof typeof QUALITIES;

/** 1 = frontier, 2 = strong, 3 = capable, null = below the bar or not scored. */
export type Tier = 1 | 2 | 3 | null;

export const TIER_NAMES: Record<1 | 2 | 3, string> = { 1: "Frontier", 2: "Strong", 3: "Capable" };
export const tierName = (tier: Tier): string => (tier ? TIER_NAMES[tier] : "Not rated");

/** The lowest tier each quality requirement accepts. */
export const WORST_TIER: Record<Quality, 1 | 2 | 3> = { frontier: 1, good: 2, cheapest: 3 };

/** A general-ability floor: no model is called frontier on the strength of one benchmark. */
export const FRONTIER_INTELLIGENCE = 54;

interface Rule {
  metric: "intelligence" | "terminalBench" | "automationBench";
  /** Minimum score for tiers 1, 2 and 3. */
  cutoffs: readonly [number, number, number];
  /** A second route into tier 3 for small models that lack the main score. */
  alternative?: { metric: "longContext" | "ifBench"; min: number };
}

export const TIER_RULES: Record<TaskType, Rule> = {
  chat: { metric: "intelligence", cutoffs: [54, 35, 10] },
  classification: { metric: "intelligence", cutoffs: [54, 20, 10], alternative: { metric: "ifBench", min: 45 } },
  summarisation: { metric: "intelligence", cutoffs: [54, 20, 10], alternative: { metric: "longContext", min: 65 } },
  code: { metric: "terminalBench", cutoffs: [55, 40, 20] },
  rag: { metric: "intelligence", cutoffs: [54, 35, 10], alternative: { metric: "longContext", min: 65 } },
  agentic: { metric: "automationBench", cutoffs: [69, 55, 30] },
};

export function tierFor(model: Model, task: TaskType): Tier {
  const scores = model.benchmarks;
  if (!scores) return null;
  const { metric, cutoffs, alternative } = TIER_RULES[task];
  const score = scores[metric] ?? 0;
  const general = scores.intelligence ?? 0;
  if (score >= cutoffs[0] && general >= FRONTIER_INTELLIGENCE) return 1;
  if (score >= cutoffs[1]) return 2;
  if (score >= cutoffs[2]) return 3;
  if (alternative && (scores[alternative.metric] ?? 0) >= alternative.min) return 3;
  return null;
}
