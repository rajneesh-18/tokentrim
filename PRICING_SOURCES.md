# Pricing sources

Generated from `src/lib/catalog/models.ts` by `npm run docs:pricing`. A test fails if this file and the engine disagree.

Prices are USD list prices for the standard, global, pay-as-you-go service. Regional, priority, and enterprise rates are not included.

Meterline's committed-capacity price is a flat 20% off list, as the assignment brief instructs. It is an assumption, not a published price.

## OpenAI
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.3 Astra, prompts over 272,000 tokens: input $16 / output $60 / cache read $0.8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (GPT-6.3 Astra): write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.2 Sol, prompts over 272,000 tokens: input $4 / output $15 / cache read $0.2 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (GPT-6.2 Sol): write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.1 Terra, prompts over 272,000 tokens: input $2 / output $7.5 / cache read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (GPT-6.1 Terra): write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6 Luna, prompts over 272,000 tokens: input $0.2 / output $0.75 / cache read $0.02 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (GPT-6 Luna): write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-5.5: input $5 / output $30 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-5.5, prompts over 272,000 tokens: input $10 / output $45 / cache read $1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (GPT-5.5): write no surcharge (input price) / read $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-5.4: input $2.5 / output $15 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-5.4, prompts over 272,000 tokens: input $5 / output $22.5 / cache read $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (GPT-5.4): write no surcharge (input price) / read $0.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-5.4 mini: input $0.75 / output $4.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (GPT-5.4 mini): write no surcharge (input price) / read $0.075 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-4.1: input $2 / output $8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (GPT-4.1): write no surcharge (input price) / read $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-4.1 shuts down on 2027-01-14 — https://developers.openai.com/api/docs/deprecations — checked 2026-12-20
- GPT-4o: input $2.5 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (GPT-4o): write no surcharge (input price) / read $1.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-4o shuts down on 2027-01-14 — https://developers.openai.com/api/docs/deprecations — checked 2026-12-20
- GPT-4o mini: input $0.15 / output $0.6 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (GPT-4o mini): write no surcharge (input price) / read $0.075 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-4o mini shuts down on 2027-01-14 — https://developers.openai.com/api/docs/deprecations — checked 2026-12-20
- Caching rules: https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Batch rules: https://developers.openai.com/api/docs/pricing — checked 2026-12-16

Note: Batch: 50% off input, output, and cached input, from the Batch table. GPT-4.1 and GPT-4o list no cached batch price, so we do not combine the two discounts for them.

Note: Cache write is the 30-minute rate, available on GPT-5.6 and later. Minimum prefix is 1,024 tokens. Older models cache automatically.

## Anthropic
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (Claude Fable 5.2): write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (Claude Opus 5.5): write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (Claude Sonnet 5.5): write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Haiku 5.5, prompts over 100,000 tokens: input $0.5 / output $2.5 / cache read $0.05 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (Claude Haiku 5.5): write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Opus 4.8: input $5 / output $25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (Claude Opus 4.8): write $6.25 / read $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Sonnet 4.6: input $3 / output $15 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (Claude Sonnet 4.6): write $3.75 / read $0.3 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Haiku 4.5: input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (Claude Haiku 4.5): write $1.25 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Caching rules: https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Batch rules: https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

Note: Batch: 50% off input and output. The pricing page states that cache multipliers combine with the batch discount.

Note: Cache write is the 5-minute rate. Minimum prefix is 512 tokens on the 5.5 and Fable 5.2 models, 1,024 on Opus 4.8 and Sonnet 4.6, and 4,096 on Haiku 4.5.

## Google
- Gemini 4 Carbon: input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (Gemini 4 Carbon): write no surcharge (input price) / read $0.2 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 4 Neon: input $3 / output $15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (Gemini 4 Neon): write no surcharge (input price) / read $0.15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 4 Hydrogen: input $1.5 / output $7.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (Gemini 4 Hydrogen): write no surcharge (input price) / read $0.075 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (Gemini 3.5 Flash-Lite): write no surcharge (input price) / read $0.03 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 3.8 Flash: input $0.75 / output $3.75 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (Gemini 3.8 Flash): write no surcharge (input price) / read $0.075 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Caching rules: https://ai.google.dev/gemini-api/docs/caching — checked 2026-12-16
- Batch rules: https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16

Note: Batch: 50% off, including the cached price.

Note: Caching is implicit, with a 4,096-token minimum. Gemini 4 cache writes will cost 1.25x input from 2027-01-12; we use today's price.

Note: Gemini 3.8 Flash is on a promotional price that doubles on 2027-01-01. It can be chosen as a current model and is never recommended.

## Mistral
- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://mistral.ai/pricing/api/ — checked 2026-12-16
- Prompt caching (Mistral Large 4): write no surcharge (input price) / read $0.07 per 1M tokens — https://mistral.ai/pricing/api/ — checked 2026-12-16
- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — https://mistral.ai/pricing/api/ — checked 2026-12-16
- Prompt caching (Mistral Small 4): no cached price published — https://mistral.ai/pricing/api/ — checked 2026-12-16
- Ministral 3 (3B): input $0.1 / output $0.1 per 1M tokens — https://mistral.ai/pricing/api/ — checked 2026-12-16
- Prompt caching (Ministral 3 (3B)): no cached price published — https://mistral.ai/pricing/api/ — checked 2026-12-16
- Caching rules: https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-16
- Batch rules: https://docs.mistral.ai/capabilities/batch/ — checked 2026-12-16

Note: Batch: 50% off. The docs do not say whether this combines with cached pricing, so we assume it does not.

Note: Caching is opt-in through prompt_cache_key. Where the pricing page shows no cached price, we apply none. No minimum is documented; we use 1,024.

## DeepSeek
- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Prompt caching (DeepSeek V4 Pro): write no surcharge (input price) / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- DeepSeek V4.1 Flash: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Prompt caching (DeepSeek V4.1 Flash): write no surcharge (input price) / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Caching rules: https://api-docs.deepseek.com/guides/kv_cache — checked 2026-12-16
- Batch rules: https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16

Note: Prices are the peak rate (01:00-04:00 and 06:00-10:00 UTC, Monday to Friday). All other hours cost half. DeepSeek has no batch discount in its price list, so we treat off-peak as the discount for work that can wait. This overstates the cost for anyone whose traffic is already mostly off-peak.

Note: DeepSeek lists two models, so there is no mid-tier to include.

## Together (open-weight)
- Kimi K3.1 Pro: input $2 / output $10 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- Prompt caching (Kimi K3.1 Pro): write no surcharge (input price) / read $0.2 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- Step 5: input $1 / output $2.7 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- Prompt caching (Step 5): write no surcharge (input price) / read $0.1 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- GLM-5.3 Flash: input $0.15 / output $0.5 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- Prompt caching (GLM-5.3 Flash): write no surcharge (input price) / read $0.03 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- Prompt caching (Qwen3.5 9B): no cached price published — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- Caching rules: https://docs.together.ai/docs/prompt-caching — checked 2026-12-16
- Batch rules: https://docs.together.ai/docs/batch-inference — checked 2026-12-16

Note: No batch discount: the batch page limits the 50% rate to two audio models.

Note: Caching is automatic with no write charge. The minimum varies by model; we use 1,024.

## Groq (open-weight)
- GPT-OSS 120B: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- Prompt caching (GPT-OSS 120B): write no surcharge (input price) / read $0.165 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- GPT-OSS 20B: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- Prompt caching (GPT-OSS 20B): write no surcharge (input price) / read $0.085 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- Caching rules: https://console.groq.com/docs/prompt-caching — checked 2026-12-16
- Batch rules: https://console.groq.com/docs/batch — checked 2026-12-16

Note: Batch: 50% off. The docs state that it does not combine with the caching discount.

Note: Cached input is 50% off. The minimum ranges from 128 to 1,024 tokens; we use 1,024.

Note: Groq's Llama models are priced by sales only, so we list the two open-weight models with public prices. That is also why there is no mid-tier.
