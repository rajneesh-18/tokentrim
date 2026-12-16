import { z } from "zod";
import { getModel, MODEL_IDS, MODELS, PROVIDERS } from "../catalog/models.ts";
import { QUALITIES, TASKS, type Quality, type TaskType } from "../catalog/tiers.ts";
import { cachesByDefault, lineSchema, type WorkloadLine } from "../workload.ts";

export const MAX_DESCRIPTION = 1500;
export const MAX_INTAKE_LINES = 6;

const taskKeys = Object.keys(TASKS) as [TaskType, ...TaskType[]];
const qualityKeys = Object.keys(QUALITIES) as [Quality, ...Quality[]];

export const INFERABLE = [
  "modelId", "requestsPerMonth", "inputTokens", "outputTokens", "task", "quality", "prefixPct", "deferrablePct",
] as const;
export type InferableField = (typeof INFERABLE)[number];

/** What the model must return. Ranges are checked here because strict JSON schema modes do not enforce them. */
const rawLineSchema = lineSchema
  .omit({ cachingInUse: true, batchInUse: true, allowRouting: true })
  .extend({ inferred: z.array(z.enum(INFERABLE)) });
const rawSchema = z.strictObject({ lines: z.array(rawLineSchema).min(1).max(MAX_INTAKE_LINES) });

export interface IntakeLine {
  line: WorkloadLine;
  inferred: InferableField[];
}

/** Collects every number in the text, expanding 40k, 1.2m and 200,000. */
export function numbersIn(text: string): number[] {
  const scale: Record<string, number> = { k: 1e3, m: 1e6, mm: 1e6, b: 1e9, thousand: 1e3, million: 1e6, billion: 1e9 };
  return [...text.toLowerCase().matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(thousand|million|billion|mm|[kmb])?(?![a-z])/g)].map(
    (m) => Number((m[1] ?? "").replaceAll(",", "")) * (scale[m[2] ?? ""] ?? 1),
  );
}

// Users often give a daily, weekly or hourly rate that becomes a monthly volume.
const RATE_FACTORS = [1, 4, 4.33, 4.345, 20, 21, 22, 30, 30.4, 31, 720, 730];

function isStated(field: InferableField, value: number, numbers: number[]): boolean {
  const factors = field === "requestsPerMonth" ? RATE_FACTORS : [1];
  return numbers.some((n) => factors.some((f) => Math.abs(n * f - value) <= Math.max(0.01 * value, 0.5)));
}

const squash = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

/** True when the text names this exact version, such as "GPT-4o" or "Sonnet 5.5". */
function namesModel(description: string, modelId: string): boolean {
  return squash(description).includes(squash(getModel(modelId).name.replace(/^Claude /, "")));
}

/**
 * Parses and validates the raw model output. A model can claim a number was
 * stated when it guessed it, so any number we cannot find in the user's own
 * text is marked as inferred regardless of what the model says.
 */
export function parseIntake(raw: string, description: string): IntakeLine[] | null {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const parsed = rawSchema.safeParse(json);
  if (!parsed.success) return null;
  const numbers = numbersIn(description);
  // A count of chats or users is not a count of API requests, so that volume was estimated.
  const countsPeople = /\b(chats?|conversations?|sessions?|users?)\b/i.test(description);
  const countsRequests = /\b(requests?|messages?|calls?)\b/i.test(description);
  // "A nightly job that tags 200k tickets" could mean per night or per month.
  const nightly = /\b(nightly|every night|each night)\b/i.test(description);
  return parsed.data.lines.map(({ inferred, ...fields }) => {
    const flags = new Set<InferableField>(inferred);
    for (const field of ["requestsPerMonth", "inputTokens", "outputTokens", "prefixPct", "deferrablePct"] as const) {
      if (!isStated(field, fields[field], numbers)) flags.add(field);
    }
    if (fields.task === "chat" && countsPeople && !countsRequests) flags.add("requestsPerMonth");
    if (nightly && !numbers.includes(fields.requestsPerMonth)) flags.add("requestsPerMonth");
    if (!namesModel(description, fields.modelId)) flags.add("modelId");
    return {
      line: {
        ...fields,
        cachingInUse: cachesByDefault(fields.modelId),
        batchInUse: false,
        allowRouting: fields.quality !== "frontier",
      },
      inferred: INFERABLE.filter((f) => flags.has(f)),
    };
  });
}

const object = (properties: Record<string, unknown>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

/** The schema sent to the provider for constrained decoding. */
export const INTAKE_JSON_SCHEMA = object({
  lines: {
    type: "array",
    items: object({
      modelId: { type: "string", enum: MODEL_IDS },
      requestsPerMonth: { type: "integer" },
      inputTokens: { type: "integer" },
      outputTokens: { type: "integer" },
      task: { type: "string", enum: taskKeys },
      quality: { type: "string", enum: qualityKeys },
      prefixPct: { type: "number" },
      deferrablePct: { type: "number" },
      inferred: { type: "array", items: { type: "string", enum: INFERABLE } },
    }),
  },
});

export const MODEL_LIST = MODELS.map((m) => `${m.id} (${PROVIDERS[m.provider].name}, ${m.name})`).join("\n");
