/**
 * Price and benchmark catalog. This file is data: PRICING_SOURCES.md and
 * MODEL_TIERS.md are generated from it, so the docs cannot drift from the engine.
 * Prices are USD per 1M tokens at each provider's standard, global, pay-as-you-go rate.
 */
export const CHECKED_ON = "2026-12-16";

export type ProviderId = "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "together" | "groq";

export interface Provider {
  name: string;
  pricingUrl: string;
  cachingUrl: string;
  batchUrl: string;
}

export const PROVIDERS: Record<ProviderId, Provider> = {
  openai: {
    name: "OpenAI",
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
    cachingUrl: "https://developers.openai.com/api/docs/guides/prompt-caching",
    batchUrl: "https://developers.openai.com/api/docs/pricing",
  },
  anthropic: {
    name: "Anthropic",
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    cachingUrl: "https://platform.claude.com/docs/en/build-with-claude/prompt-caching",
    batchUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
  },
  google: {
    name: "Google",
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    cachingUrl: "https://ai.google.dev/gemini-api/docs/caching",
    batchUrl: "https://ai.google.dev/gemini-api/docs/pricing",
  },
  mistral: {
    name: "Mistral",
    pricingUrl: "https://mistral.ai/pricing/api/",
    cachingUrl: "https://docs.mistral.ai/inference/conversations/advanced/prompt-caching",
    batchUrl: "https://docs.mistral.ai/capabilities/batch/",
  },
  deepseek: {
    name: "DeepSeek",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    cachingUrl: "https://api-docs.deepseek.com/guides/kv_cache",
    batchUrl: "https://api-docs.deepseek.com/quick_start/pricing",
  },
  together: {
    name: "Together (open-weight)",
    pricingUrl: "https://docs.together.ai/docs/serverless/models",
    cachingUrl: "https://docs.together.ai/docs/prompt-caching",
    batchUrl: "https://docs.together.ai/docs/batch-inference",
  },
  groq: {
    name: "Groq (open-weight)",
    pricingUrl: "https://console.groq.com/docs/models",
    cachingUrl: "https://console.groq.com/docs/prompt-caching",
    batchUrl: "https://console.groq.com/docs/batch",
  },
};

export interface Rates {
  input: number;
  output: number;
  /** Price of input tokens served from cache. Absent when the model has no cache price. */
  cacheRead?: number;
  /** Price of input tokens written to cache. Absent when writes cost the normal input rate. */
  cacheWrite?: number;
}

export interface CacheRules {
  minTokens: number;
  /** True when the provider caches shared prefixes with no code change. */
  automatic: boolean;
  /** Whether the cache discount also applies to batch requests. */
  stacksWithBatch: boolean;
}

export interface Benchmarks {
  /** Artificial Analysis slug, so every score has a page behind it. */
  slug: string;
  intelligence?: number;
  terminalBench?: number;
  automationBench?: number;
  longContext?: number;
  ifBench?: number;
}

export interface Model {
  id: string;
  provider: ProviderId;
  name: string;
  /** Older models can be selected as the current model but are never recommended. */
  currentOnly?: boolean;
  position?: "flagship" | "mid-tier" | "smallest";
  context: number;
  rates: Rates;
  /** Some models charge more for the whole request above a prompt-size threshold. */
  longPrompt?: { above: number; rates: Rates };
  cache?: CacheRules;
  /** Fraction of list price paid for deferrable work. Absent means no batch discount. */
  deferredMultiplier?: number;
  note?: string;
  /** Shutdown date announced by the provider, with the page that says so. */
  retires?: { on: string; url: string };
  benchmarks?: Benchmarks;
}

const openaiCache: CacheRules = { minTokens: 1024, automatic: false, stacksWithBatch: true };
const openaiAutoCache: CacheRules = { ...openaiCache, automatic: true };
const anthropicCache = (minTokens: number): CacheRules => ({ minTokens, automatic: false, stacksWithBatch: true });
const geminiCache: CacheRules = { minTokens: 4096, automatic: true, stacksWithBatch: true };
// Mistral does not document a minimum or whether cache and batch discounts combine, so we assume the stricter case.
const mistralCache: CacheRules = { minTokens: 1024, automatic: false, stacksWithBatch: false };
const deepseekCache: CacheRules = { minTokens: 1024, automatic: true, stacksWithBatch: true };
const hostedCache: CacheRules = { minTokens: 1024, automatic: true, stacksWithBatch: false };

const M = 1_000_000;
const GPT4_RETIRES = { on: "2027-01-14", url: "https://developers.openai.com/api/docs/deprecations" };
const DEEPSEEK_NOTE = "Peak list price. Weekday off-peak hours and weekends cost half, which we treat as the deferral discount.";

export const MODELS: readonly Model[] = [
  // OpenAI
  {
    id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", position: "flagship", context: M,
    rates: { input: 8, output: 40, cacheRead: 0.4, cacheWrite: 10 },
    longPrompt: { above: 272_000, rates: { input: 16, output: 60, cacheRead: 0.8, cacheWrite: 20 } },
    cache: openaiCache, deferredMultiplier: 0.5,
    benchmarks: { slug: "gpt-6-3-astra", intelligence: 64, terminalBench: 66.2, automationBench: 76.2 },
  },
  {
    id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", position: "mid-tier", context: M,
    rates: { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
    longPrompt: { above: 272_000, rates: { input: 4, output: 15, cacheRead: 0.2, cacheWrite: 5 } },
    cache: openaiCache, deferredMultiplier: 0.5,
    benchmarks: { slug: "gpt-6-2-sol", intelligence: 57.3, terminalBench: 60.1, automationBench: 71.3 },
  },
  {
    id: "gpt-6.1-terra", provider: "openai", name: "GPT-6.1 Terra", position: "mid-tier", context: M,
    rates: { input: 1, output: 5, cacheRead: 0.05, cacheWrite: 1.25 },
    longPrompt: { above: 272_000, rates: { input: 2, output: 7.5, cacheRead: 0.1, cacheWrite: 2.5 } },
    cache: openaiCache, deferredMultiplier: 0.5,
    benchmarks: { slug: "gpt-6-1-terra", intelligence: 51.4, terminalBench: 56.6, automationBench: 60.2, longContext: 82.7 },
  },
  {
    id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", position: "smallest", context: M,
    rates: { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
    longPrompt: { above: 272_000, rates: { input: 0.2, output: 0.75, cacheRead: 0.02, cacheWrite: 0.25 } },
    cache: openaiCache, deferredMultiplier: 0.5,
    benchmarks: { slug: "gpt-6-luna", intelligence: 27.9, terminalBench: 12.6, automationBench: 53.2, longContext: 83.3 },
  },
  {
    id: "gpt-5.5", provider: "openai", name: "GPT-5.5", currentOnly: true, context: M,
    rates: { input: 5, output: 30, cacheRead: 0.5 },
    longPrompt: { above: 272_000, rates: { input: 10, output: 45, cacheRead: 1 } },
    cache: openaiAutoCache, deferredMultiplier: 0.5,
  },
  {
    id: "gpt-5.4", provider: "openai", name: "GPT-5.4", currentOnly: true, context: M,
    rates: { input: 2.5, output: 15, cacheRead: 0.25 },
    longPrompt: { above: 272_000, rates: { input: 5, output: 22.5, cacheRead: 0.5 } },
    cache: openaiAutoCache, deferredMultiplier: 0.5,
  },
  {
    id: "gpt-5.4-mini", provider: "openai", name: "GPT-5.4 mini", currentOnly: true, context: 400_000,
    rates: { input: 0.75, output: 4.5, cacheRead: 0.075 }, cache: openaiAutoCache, deferredMultiplier: 0.5,
  },
  {
    id: "gpt-4.1", provider: "openai", name: "GPT-4.1", currentOnly: true, context: M,
    retires: GPT4_RETIRES,
    rates: { input: 2, output: 8, cacheRead: 0.5 },
    cache: { ...openaiAutoCache, stacksWithBatch: false }, deferredMultiplier: 0.5,
  },
  {
    id: "gpt-4o", provider: "openai", name: "GPT-4o", currentOnly: true, context: 128_000,
    retires: GPT4_RETIRES,
    rates: { input: 2.5, output: 10, cacheRead: 1.25 },
    cache: { ...openaiAutoCache, stacksWithBatch: false }, deferredMultiplier: 0.5,
  },
  {
    id: "gpt-4o-mini", provider: "openai", name: "GPT-4o mini", currentOnly: true, context: 128_000,
    retires: GPT4_RETIRES,
    rates: { input: 0.15, output: 0.6, cacheRead: 0.075 },
    cache: { ...openaiAutoCache, stacksWithBatch: false }, deferredMultiplier: 0.5,
  },
  // Anthropic
  {
    id: "claude-fable-5.2", provider: "anthropic", name: "Claude Fable 5.2", position: "flagship", context: M,
    rates: { input: 8, output: 40, cacheRead: 0.2, cacheWrite: 10 }, cache: anthropicCache(512), deferredMultiplier: 0.5,
    benchmarks: { slug: "claude-fable-5-2", intelligence: 64.8, terminalBench: 61.6, automationBench: 76.4, longContext: 83.3 },
  },
  {
    id: "claude-opus-5.5", provider: "anthropic", name: "Claude Opus 5.5", position: "flagship", context: M,
    rates: { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 }, cache: anthropicCache(512), deferredMultiplier: 0.5,
    benchmarks: { slug: "claude-opus-5-5", intelligence: 59.1, terminalBench: 59.1, automationBench: 69.5, longContext: 84.7 },
  },
  {
    id: "claude-sonnet-5.5", provider: "anthropic", name: "Claude Sonnet 5.5", position: "mid-tier", context: M,
    rates: { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 }, cache: anthropicCache(512), deferredMultiplier: 0.5,
    benchmarks: { slug: "claude-sonnet-5-5", intelligence: 54.7, terminalBench: 65.2, automationBench: 71.8, longContext: 82.7 },
  },
  {
    id: "claude-haiku-5.5", provider: "anthropic", name: "Claude Haiku 5.5", position: "smallest", context: M,
    rates: { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
    longPrompt: { above: 100_000, rates: { input: 0.5, output: 2.5, cacheRead: 0.05, cacheWrite: 0.625 } },
    cache: anthropicCache(512), deferredMultiplier: 0.5,
    benchmarks: { slug: "claude-haiku-5-5", intelligence: 36.5, terminalBench: 33.3, automationBench: 35.4, longContext: 82.7 },
  },
  {
    id: "claude-opus-4.8", provider: "anthropic", name: "Claude Opus 4.8", currentOnly: true, context: M,
    rates: { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 }, cache: anthropicCache(1024), deferredMultiplier: 0.5,
  },
  {
    id: "claude-sonnet-4.6", provider: "anthropic", name: "Claude Sonnet 4.6", currentOnly: true, context: M,
    rates: { input: 3, output: 15, cacheRead: 0.3, cacheWrite: 3.75 }, cache: anthropicCache(1024), deferredMultiplier: 0.5,
  },
  {
    id: "claude-haiku-4.5", provider: "anthropic", name: "Claude Haiku 4.5", currentOnly: true, context: 200_000,
    rates: { input: 1, output: 5, cacheRead: 0.1, cacheWrite: 1.25 }, cache: anthropicCache(4096), deferredMultiplier: 0.5,
  },
  // Google
  {
    id: "gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", position: "flagship", context: M,
    rates: { input: 4, output: 20, cacheRead: 0.2 }, cache: geminiCache, deferredMultiplier: 0.5,
    note: "Cache writes will cost 1.25x input from 2027-01-12.",
    benchmarks: { slug: "gemini-4-carbon", intelligence: 60.1, terminalBench: 66.2, automationBench: 77.8 },
  },
  {
    id: "gemini-4-neon", provider: "google", name: "Gemini 4 Neon", position: "mid-tier", context: M,
    rates: { input: 3, output: 15, cacheRead: 0.15 }, cache: geminiCache, deferredMultiplier: 0.5,
    note: "Cache writes will cost 1.25x input from 2027-01-12.",
    benchmarks: { slug: "gemini-4-neon", intelligence: 61.5, terminalBench: 65.2, automationBench: 79.3 },
  },
  {
    id: "gemini-4-hydrogen", provider: "google", name: "Gemini 4 Hydrogen", position: "mid-tier", context: M,
    rates: { input: 1.5, output: 7.5, cacheRead: 0.075 }, cache: geminiCache, deferredMultiplier: 0.5,
    note: "Cache writes will cost 1.25x input from 2027-01-12.",
    benchmarks: { slug: "gemini-4-hydrogen", intelligence: 54.1, terminalBench: 55.1, automationBench: 76.1 },
  },
  {
    id: "gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", position: "smallest", context: M,
    rates: { input: 0.3, output: 2.5, cacheRead: 0.03 }, cache: geminiCache, deferredMultiplier: 0.5,
    benchmarks: { slug: "gemini-3-5-flash-lite", intelligence: 11.7, terminalBench: 1, automationBench: 25, longContext: 76 },
  },
  {
    id: "gemini-3.8-flash", provider: "google", name: "Gemini 3.8 Flash", currentOnly: true, context: M,
    rates: { input: 0.75, output: 3.75, cacheRead: 0.075 }, cache: geminiCache, deferredMultiplier: 0.5,
    note: "Promotional price. It doubles on 2027-01-01, so we never recommend moving to it.",
  },
  // Mistral
  {
    id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", position: "flagship", context: M,
    rates: { input: 0.7, output: 2.1, cacheRead: 0.07 }, cache: mistralCache, deferredMultiplier: 0.5,
    benchmarks: { slug: "mistral-large-4", intelligence: 26.1, terminalBench: 24.7, automationBench: 57.8 },
  },
  {
    id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", position: "mid-tier", context: 256_000,
    rates: { input: 0.15, output: 0.6 }, deferredMultiplier: 0.5,
    benchmarks: { slug: "mistral-small-4", intelligence: 4.3, terminalBench: 0, automationBench: 1, longContext: 49.7, ifBench: 48.2 },
  },
  {
    id: "ministral-3-3b", provider: "mistral", name: "Ministral 3 (3B)", position: "smallest", context: 256_000,
    rates: { input: 0.1, output: 0.1 }, deferredMultiplier: 0.5,
    benchmarks: { slug: "ministral-3-3b", terminalBench: 0, automationBench: 0.7, longContext: 17, ifBench: 26.8 },
  },
  // DeepSeek
  {
    id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", position: "flagship", context: M,
    rates: { input: 1.32, output: 3.96, cacheRead: 0.044 }, cache: deepseekCache, deferredMultiplier: 0.5, note: DEEPSEEK_NOTE,
    benchmarks: { slug: "deepseek-v4-pro", intelligence: 23.1, terminalBench: 14.1, automationBench: 56.7, longContext: 80.3 },
  },
  {
    id: "deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", position: "smallest", context: M,
    rates: { input: 0.3, output: 1.2, cacheRead: 0.006 }, cache: deepseekCache, deferredMultiplier: 0.5, note: DEEPSEEK_NOTE,
    benchmarks: { slug: "deepseek-v4-1-flash", intelligence: 40.6, terminalBench: 53, automationBench: 73.4 },
  },
  // Together
  {
    id: "kimi-k3.1-pro", provider: "together", name: "Kimi K3.1 Pro", position: "flagship", context: M,
    rates: { input: 2, output: 10, cacheRead: 0.2 }, cache: hostedCache,
    benchmarks: { slug: "kimi-k3-1-pro", intelligence: 46.6, terminalBench: 68.2, automationBench: 73.3, longContext: 86.3 },
  },
  {
    id: "step-5", provider: "together", name: "Step 5", position: "mid-tier", context: M,
    rates: { input: 1, output: 2.7, cacheRead: 0.1 }, cache: hostedCache,
    benchmarks: { slug: "step-5", intelligence: 40.4, terminalBench: 44.4, automationBench: 65.5 },
  },
  {
    id: "glm-5.3-flash", provider: "together", name: "GLM-5.3 Flash", position: "mid-tier", context: M,
    rates: { input: 0.15, output: 0.5, cacheRead: 0.03 }, cache: hostedCache,
    benchmarks: { slug: "glm-5-3-flash", intelligence: 27.7, terminalBench: 32.8, automationBench: 60.4, longContext: 80 },
  },
  {
    id: "qwen3.5-9b", provider: "together", name: "Qwen3.5 9B", position: "smallest", context: 262_144,
    rates: { input: 0.17, output: 0.25 },
    benchmarks: { slug: "qwen3-5-9b", terminalBench: 0.5, automationBench: 1, longContext: 70, ifBench: 66.7 },
  },
  // Groq
  {
    id: "gpt-oss-120b", provider: "groq", name: "GPT-OSS 120B", position: "flagship", context: 131_072,
    rates: { input: 0.33, output: 0.71, cacheRead: 0.165 }, cache: hostedCache, deferredMultiplier: 0.5,
    benchmarks: { slug: "gpt-oss-120b", intelligence: 3.8, terminalBench: 0, automationBench: 0.2, longContext: 52, ifBench: 69 },
  },
  {
    id: "gpt-oss-20b", provider: "groq", name: "GPT-OSS 20B", position: "smallest", context: 131_072,
    rates: { input: 0.17, output: 0.36, cacheRead: 0.085 }, cache: hostedCache, deferredMultiplier: 0.5,
    benchmarks: { slug: "gpt-oss-20b", terminalBench: 0, automationBench: 0.2, longContext: 34.7, ifBench: 65.1 },
  },
];

const byId = new Map(MODELS.map((m) => [m.id, m]));

export function getModel(id: string): Model {
  const model = byId.get(id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}

export const MODEL_IDS = MODELS.map((m) => m.id) as [string, ...string[]];
export const PROVIDER_IDS = Object.keys(PROVIDERS) as [ProviderId, ...ProviderId[]];
