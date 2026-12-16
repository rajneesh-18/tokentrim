import { z } from "zod";
import { getModel, MODEL_IDS, PROVIDER_IDS } from "./catalog/models.ts";
import { QUALITIES, TASKS, type Quality, type TaskType } from "./catalog/tiers.ts";

const keys = <T extends string>(o: Record<T, unknown>) => Object.keys(o) as [T, ...T[]];

export const MAX_LINES = 10;

export const lineSchema = z.strictObject({
  modelId: z.enum(MODEL_IDS),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  inputTokens: z.number().int().min(1).max(1_000_000),
  outputTokens: z.number().int().min(1).max(200_000),
  task: z.enum(keys<TaskType>(TASKS)),
  quality: z.enum(keys<Quality>(QUALITIES)),
  /** Share of input that is a repeated prefix, 0 to 100. */
  prefixPct: z.number().min(0).max(100),
  /** Share of requests that can wait up to 24 hours, 0 to 100. */
  deferrablePct: z.number().min(0).max(100),
  cachingInUse: z.boolean(),
  batchInUse: z.boolean(),
  allowRouting: z.boolean(),
});
export type WorkloadLine = z.infer<typeof lineSchema>;

export const workloadSchema = z.strictObject({
  lines: z.array(lineSchema).min(1).max(MAX_LINES),
  excludedProviders: z.array(z.enum(PROVIDER_IDS)).max(PROVIDER_IDS.length),
});
export type Workload = z.infer<typeof workloadSchema>;

/** Providers that cache shared prefixes automatically are already giving the user that discount. */
export const cachesByDefault = (modelId: string): boolean => getModel(modelId).cache?.automatic ?? false;

export const defaultLine = (): WorkloadLine => ({
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 40_000,
  inputTokens: 3_000,
  outputTokens: 400,
  task: "chat",
  quality: "good",
  prefixPct: 60,
  deferrablePct: 0,
  cachingInUse: false,
  batchInUse: false,
  allowRouting: true,
});
