import { SYSTEM_PROMPT, userPrompt } from "./prompt.ts";
import { INTAKE_JSON_SCHEMA, parseIntake, type IntakeLine } from "./schema.ts";

export interface LlmConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
  inputPrice: number;
  outputPrice: number;
}

export const TIMEOUT_MS = 12_000;
export const MAX_OUTPUT_TOKENS = 3000;

const price = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return value && Number.isFinite(n) && n > 0 ? n : fallback;
};

export function llmConfig(env: Record<string, string | undefined> = process.env): LlmConfig | null {
  if (!env.LLM_API_KEY) return null;
  return {
    apiKey: env.LLM_API_KEY,
    baseUrl: (env.LLM_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai").replace(/\/$/, ""),
    model: env.LLM_MODEL || "gemini-3.5-flash-lite",
    inputPrice: price(env.LLM_INPUT_PRICE, 0.3),
    outputPrice: price(env.LLM_OUTPUT_PRICE, 2.5),
  };
}

/**
 * Upper bound in USD for one call. A token is never shorter than one byte of
 * UTF-8, so counting bytes as tokens cannot underestimate. The schema is counted
 * twice because providers render it into the prompt in their own format.
 */
export function worstCaseCost(config: LlmConfig, description: string): number {
  const bytes = (s: string) => new TextEncoder().encode(s).length;
  const input = bytes(SYSTEM_PROMPT) + bytes(userPrompt(description)) + 2 * bytes(JSON.stringify(INTAKE_JSON_SCHEMA));
  return (input * config.inputPrice + MAX_OUTPUT_TOKENS * config.outputPrice) / 1_000_000;
}

export type IntakeResult = { ok: true; lines: IntakeLine[] } | { ok: false; reason: "unavailable" | "invalid" };

/** One attempt, no retries: the manual form is a better fallback than a slow second try. */
export async function runIntake(config: LlmConfig, description: string, fetcher: typeof fetch = fetch): Promise<IntakeResult> {
  try {
    const res = await fetcher(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify({
        model: config.model,
        max_completion_tokens: MAX_OUTPUT_TOKENS,
        reasoning_effort: "low",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt(description) },
        ],
        response_format: { type: "json_schema", json_schema: { name: "workload", strict: true, schema: INTAKE_JSON_SCHEMA } },
      }),
    });
    if (!res.ok) {
      console.error("intake: provider returned", res.status);
      return { ok: false, reason: "unavailable" };
    }
    const body = (await res.json()) as { choices?: { message?: { content?: unknown } }[] };
    const content = body.choices?.[0]?.message?.content;
    const lines = typeof content === "string" ? parseIntake(content, description) : null;
    return lines ? { ok: true, lines } : { ok: false, reason: "invalid" };
  } catch (error) {
    console.error("intake: request failed", error instanceof Error ? error.name : "unknown");
    return { ok: false, reason: "unavailable" };
  }
}
