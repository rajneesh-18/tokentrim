import { CHECKED_ON, MODELS, PROVIDERS, type Model, type ProviderId } from "../src/lib/catalog/models.ts";
import { FRONTIER_INTELLIGENCE, TASKS, TIER_RULES, tierFor, tierName, type TaskType } from "../src/lib/catalog/tiers.ts";

const money = (n: number) => `$${Number(n.toFixed(4))}`;
const checked = `checked ${CHECKED_ON}`;

function cacheLine(m: Model): string {
  const url = PROVIDERS[m.provider].pricingUrl;
  if (m.rates.cacheRead === undefined) return `- Prompt caching (${m.name}): no cached price published — ${url} — ${checked}`;
  const write = m.rates.cacheWrite === undefined ? "no surcharge (input price)" : money(m.rates.cacheWrite);
  return `- Prompt caching (${m.name}): write ${write} / read ${money(m.rates.cacheRead)} per 1M tokens — ${url} — ${checked}`;
}

const PROVIDER_NOTES: Record<ProviderId, string[]> = {
  openai: [
    "Batch: 50% off input, output, and cached input, from the Batch table. GPT-4.1 and GPT-4o list no cached batch price, so we do not combine the two discounts for them.",
    "Cache write is the 30-minute rate, available on GPT-5.6 and later. Minimum prefix is 1,024 tokens. Older models cache automatically.",
  ],
  anthropic: [
    "Batch: 50% off input and output. The pricing page states that cache multipliers combine with the batch discount.",
    "Cache write is the 5-minute rate. Minimum prefix is 512 tokens on the 5.5 and Fable 5.2 models, 1,024 on Opus 4.8 and Sonnet 4.6, and 4,096 on Haiku 4.5.",
  ],
  google: [
    "Batch: 50% off, including the cached price.",
    "Caching is implicit, with a 4,096-token minimum. Gemini 4 cache writes will cost 1.25x input from 2027-01-12; we use today's price.",
    "Gemini 3.8 Flash is on a promotional price that doubles on 2027-01-01. It can be chosen as a current model and is never recommended.",
  ],
  mistral: [
    "Batch: 50% off. The docs do not say whether this combines with cached pricing, so we assume it does not.",
    "Caching is opt-in through prompt_cache_key. Where the pricing page shows no cached price, we apply none. No minimum is documented; we use 1,024.",
  ],
  deepseek: [
    "Prices are the peak rate (01:00-04:00 and 06:00-10:00 UTC, Monday to Friday). All other hours cost half. DeepSeek has no batch discount in its price list, so we treat off-peak as the discount for work that can wait. This overstates the cost for anyone whose traffic is already mostly off-peak.",
    "DeepSeek lists two models, so there is no mid-tier to include.",
  ],
  together: [
    "No batch discount: the batch page limits the 50% rate to two audio models.",
    "Caching is automatic with no write charge. The minimum varies by model; we use 1,024.",
  ],
  groq: [
    "Batch: 50% off. The docs state that it does not combine with the caching discount.",
    "Cached input is 50% off. The minimum ranges from 128 to 1,024 tokens; we use 1,024.",
    "Groq's Llama models are priced by sales only, so we list the two open-weight models with public prices. That is also why there is no mid-tier.",
  ],
};

export function pricingDoc(): string {
  const sections = (Object.keys(PROVIDERS) as ProviderId[]).map((id) => {
    const p = PROVIDERS[id];
    const models = MODELS.filter((m) => m.provider === id);
    return [
      `## ${p.name}`,
      ...models.flatMap((m) => [
        `- ${m.name}: input ${money(m.rates.input)} / output ${money(m.rates.output)} per 1M tokens — ${p.pricingUrl} — ${checked}`,
        ...(m.longPrompt
          ? [`- ${m.name}, prompts over ${m.longPrompt.above.toLocaleString("en-US")} tokens: input ${money(m.longPrompt.rates.input)} / output ${money(m.longPrompt.rates.output)} / cache read ${money(m.longPrompt.rates.cacheRead ?? 0)} per 1M tokens — ${p.pricingUrl} — ${checked}`]
          : []),
        cacheLine(m),
        ...(m.retires ? [`- ${m.name} shuts down on ${m.retires.on} — ${m.retires.url} — checked 2026-12-20`] : []),
      ]),
      `- Caching rules: ${p.cachingUrl} — ${checked}`,
      `- Batch rules: ${p.batchUrl} — ${checked}`,
      "",
      ...PROVIDER_NOTES[id].map((n) => `Note: ${n}`).flatMap((n) => [n, ""]),
    ].join("\n");
  });
  return `# Pricing sources

Generated from \`src/lib/catalog/models.ts\` by \`npm run docs:pricing\`. A test fails if this file and the engine disagree.

Prices are USD list prices for the standard, global, pay-as-you-go service. Regional, priority, and enterprise rates are not included.

Meterline's committed-capacity price is a flat 20% off list, as the assignment brief instructs. It is an assumption, not a published price.

${sections.join("\n")}`;
}

const METRIC_NAMES = {
  intelligence: "Intelligence Index",
  terminalBench: "Terminal-Bench 4.1",
  automationBench: "AutomationBench (partial score)",
  longContext: "AA-LCR (long-context reasoning)",
  ifBench: "IFBench (instruction following)",
};

export function tiersDoc(): string {
  const ranked = MODELS.filter((m) => m.benchmarks);
  const sections = (Object.keys(TASKS) as TaskType[]).map((task) => {
    const { metric, cutoffs, alternative } = TIER_RULES[task];
    const rows = ranked
      .map((m) => ({ m, tier: tierFor(m, task) }))
      .sort((a, b) => (a.tier ?? 9) - (b.tier ?? 9) || (b.m.benchmarks?.[metric] ?? -1) - (a.m.benchmarks?.[metric] ?? -1))
      .map(({ m, tier }) => {
        const b = m.benchmarks!;
        const extra = alternative ? ` | ${b[alternative.metric] ?? "—"}` : "";
        return `| ${tierName(tier)} | ${m.name} | ${b[metric] ?? "—"}${extra} | https://artificialanalysis.ai/models/${b.slug} |`;
      });
    return [
      `## ${TASKS[task]}`,
      "",
      `Scored on ${METRIC_NAMES[metric]}. Frontier: ${cutoffs[0]} or more${metric === "intelligence" ? "" : `, and an Intelligence Index of ${FRONTIER_INTELLIGENCE} or more`}. Strong: ${cutoffs[1]} or more. Capable: ${cutoffs[2]} or more${alternative ? `, or ${alternative.min} or more on ${METRIC_NAMES[alternative.metric]}` : ""}.`,
      "",
      `| Tier | Model | ${METRIC_NAMES[metric]}${alternative ? ` | ${METRIC_NAMES[alternative.metric]}` : ""} | Source |`,
      `| --- | --- | ---${alternative ? " | ---" : ""} | --- |`,
      ...rows,
      "",
    ].join("\n");
  });
  return `# Model tiers

Generated from \`src/lib/catalog/\` by \`npm run docs:pricing\`. The engine computes tiers from these scores and cutoffs, so nothing is placed by hand.

All scores are from Artificial Analysis (https://artificialanalysis.ai/models), read on ${CHECKED_ON}. One independent lab running the same tests on every model is easier to compare than each provider's own claims. Scores are percentages, except the Intelligence Index, which is a composite.

"Must stay frontier" accepts Frontier only. "Good enough is fine" accepts Strong or better. "Cheapest that works" accepts Capable or better. "Not rated" models are never recommended for that task.

${sections.join("\n")}
## Where we used judgment

- **The cutoffs.** No benchmark says where "good enough" begins. Frontier is set about 10 points below the leader on the Intelligence Index, which takes in models from OpenAI, Anthropic, and Google and leaves out GPT-6.1 Terra at 51. The lower cutoffs sit in gaps between clusters of scores.
- **The AutomationBench frontier cutoff is 69, not 70.** Claude Opus 5.5 scores 69.5 and sits with the frontier group on every other measure. A round 70 would have excluded it by half a point.
- **A general floor for frontier.** Kimi K3.1 Pro has the highest Terminal-Bench score in the table but an Intelligence Index of 47, so it is rated Strong for code. One benchmark should not be enough to replace a frontier model someone said they must keep.
- **The index as a stand-in.** Artificial Analysis has no separate score for chat, classification, summarisation, or RAG that covers every model here. The index is a general measure and is harder than most classification work, so small models can qualify for those tasks through IFBench or AA-LCR instead.
- **Effort settings.** Most scores are from each model's highest reasoning effort. At low effort they drop a lot: GPT-6 Luna scores 28 at max and 10 at low. We first set the Strong cutoff for chat and RAG at 25, which let Luna replace a frontier model for "good enough" chat. Short replies imply low effort, so we raised it to 35.
- **Missing scores.** A dash means no published score. A missing score never helps a model: it counts as zero.
- **Older models.** Models kept only as a "current model" choice are not rated, and are never recommended.
`;
}
