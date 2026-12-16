# Model tiers

Generated from `src/lib/catalog/` by `npm run docs:pricing`. The engine computes tiers from these scores and cutoffs, so nothing is placed by hand.

All scores are from Artificial Analysis (https://artificialanalysis.ai/models), read on 2026-12-16. One independent lab running the same tests on every model is easier to compare than each provider's own claims. Scores are percentages, except the Intelligence Index, which is a composite.

"Must stay frontier" accepts Frontier only. "Good enough is fine" accepts Strong or better. "Cheapest that works" accepts Capable or better. "Not rated" models are never recommended for that task.

## Chat

Scored on Intelligence Index. Frontier: 54 or more. Strong: 35 or more. Capable: 10 or more.

| Tier | Model | Intelligence Index | Source |
| --- | --- | --- | --- |
| Frontier | Claude Fable 5.2 | 64.8 | https://artificialanalysis.ai/models/claude-fable-5-2 |
| Frontier | GPT-6.3 Astra | 64 | https://artificialanalysis.ai/models/gpt-6-3-astra |
| Frontier | Gemini 4 Neon | 61.5 | https://artificialanalysis.ai/models/gemini-4-neon |
| Frontier | Gemini 4 Carbon | 60.1 | https://artificialanalysis.ai/models/gemini-4-carbon |
| Frontier | Claude Opus 5.5 | 59.1 | https://artificialanalysis.ai/models/claude-opus-5-5 |
| Frontier | GPT-6.2 Sol | 57.3 | https://artificialanalysis.ai/models/gpt-6-2-sol |
| Frontier | Claude Sonnet 5.5 | 54.7 | https://artificialanalysis.ai/models/claude-sonnet-5-5 |
| Frontier | Gemini 4 Hydrogen | 54.1 | https://artificialanalysis.ai/models/gemini-4-hydrogen |
| Strong | GPT-6.1 Terra | 51.4 | https://artificialanalysis.ai/models/gpt-6-1-terra |
| Strong | Kimi K3.1 Pro | 46.6 | https://artificialanalysis.ai/models/kimi-k3-1-pro |
| Strong | DeepSeek V4.1 Flash | 40.6 | https://artificialanalysis.ai/models/deepseek-v4-1-flash |
| Strong | Step 5 | 40.4 | https://artificialanalysis.ai/models/step-5 |
| Strong | Claude Haiku 5.5 | 36.5 | https://artificialanalysis.ai/models/claude-haiku-5-5 |
| Capable | GPT-6 Luna | 27.9 | https://artificialanalysis.ai/models/gpt-6-luna |
| Capable | GLM-5.3 Flash | 27.7 | https://artificialanalysis.ai/models/glm-5-3-flash |
| Capable | Mistral Large 4 | 26.1 | https://artificialanalysis.ai/models/mistral-large-4 |
| Capable | DeepSeek V4 Pro | 23.1 | https://artificialanalysis.ai/models/deepseek-v4-pro |
| Capable | Gemini 3.5 Flash-Lite | 11.7 | https://artificialanalysis.ai/models/gemini-3-5-flash-lite |
| Not rated | Mistral Small 4 | 4.3 | https://artificialanalysis.ai/models/mistral-small-4 |
| Not rated | GPT-OSS 120B | 3.8 | https://artificialanalysis.ai/models/gpt-oss-120b |
| Not rated | Ministral 3 (3B) | — | https://artificialanalysis.ai/models/ministral-3-3b |
| Not rated | Qwen3.5 9B | — | https://artificialanalysis.ai/models/qwen3-5-9b |
| Not rated | GPT-OSS 20B | — | https://artificialanalysis.ai/models/gpt-oss-20b |

## Classification / extraction

Scored on Intelligence Index. Frontier: 54 or more. Strong: 20 or more. Capable: 10 or more, or 45 or more on IFBench (instruction following).

| Tier | Model | Intelligence Index | IFBench (instruction following) | Source |
| --- | --- | --- | --- | --- |
| Frontier | Claude Fable 5.2 | 64.8 | — | https://artificialanalysis.ai/models/claude-fable-5-2 |
| Frontier | GPT-6.3 Astra | 64 | — | https://artificialanalysis.ai/models/gpt-6-3-astra |
| Frontier | Gemini 4 Neon | 61.5 | — | https://artificialanalysis.ai/models/gemini-4-neon |
| Frontier | Gemini 4 Carbon | 60.1 | — | https://artificialanalysis.ai/models/gemini-4-carbon |
| Frontier | Claude Opus 5.5 | 59.1 | — | https://artificialanalysis.ai/models/claude-opus-5-5 |
| Frontier | GPT-6.2 Sol | 57.3 | — | https://artificialanalysis.ai/models/gpt-6-2-sol |
| Frontier | Claude Sonnet 5.5 | 54.7 | — | https://artificialanalysis.ai/models/claude-sonnet-5-5 |
| Frontier | Gemini 4 Hydrogen | 54.1 | — | https://artificialanalysis.ai/models/gemini-4-hydrogen |
| Strong | GPT-6.1 Terra | 51.4 | — | https://artificialanalysis.ai/models/gpt-6-1-terra |
| Strong | Kimi K3.1 Pro | 46.6 | — | https://artificialanalysis.ai/models/kimi-k3-1-pro |
| Strong | DeepSeek V4.1 Flash | 40.6 | — | https://artificialanalysis.ai/models/deepseek-v4-1-flash |
| Strong | Step 5 | 40.4 | — | https://artificialanalysis.ai/models/step-5 |
| Strong | Claude Haiku 5.5 | 36.5 | — | https://artificialanalysis.ai/models/claude-haiku-5-5 |
| Strong | GPT-6 Luna | 27.9 | — | https://artificialanalysis.ai/models/gpt-6-luna |
| Strong | GLM-5.3 Flash | 27.7 | — | https://artificialanalysis.ai/models/glm-5-3-flash |
| Strong | Mistral Large 4 | 26.1 | — | https://artificialanalysis.ai/models/mistral-large-4 |
| Strong | DeepSeek V4 Pro | 23.1 | — | https://artificialanalysis.ai/models/deepseek-v4-pro |
| Capable | Gemini 3.5 Flash-Lite | 11.7 | — | https://artificialanalysis.ai/models/gemini-3-5-flash-lite |
| Capable | Mistral Small 4 | 4.3 | 48.2 | https://artificialanalysis.ai/models/mistral-small-4 |
| Capable | GPT-OSS 120B | 3.8 | 69 | https://artificialanalysis.ai/models/gpt-oss-120b |
| Capable | Qwen3.5 9B | — | 66.7 | https://artificialanalysis.ai/models/qwen3-5-9b |
| Capable | GPT-OSS 20B | — | 65.1 | https://artificialanalysis.ai/models/gpt-oss-20b |
| Not rated | Ministral 3 (3B) | — | 26.8 | https://artificialanalysis.ai/models/ministral-3-3b |

## Summarisation

Scored on Intelligence Index. Frontier: 54 or more. Strong: 20 or more. Capable: 10 or more, or 65 or more on AA-LCR (long-context reasoning).

| Tier | Model | Intelligence Index | AA-LCR (long-context reasoning) | Source |
| --- | --- | --- | --- | --- |
| Frontier | Claude Fable 5.2 | 64.8 | 83.3 | https://artificialanalysis.ai/models/claude-fable-5-2 |
| Frontier | GPT-6.3 Astra | 64 | — | https://artificialanalysis.ai/models/gpt-6-3-astra |
| Frontier | Gemini 4 Neon | 61.5 | — | https://artificialanalysis.ai/models/gemini-4-neon |
| Frontier | Gemini 4 Carbon | 60.1 | — | https://artificialanalysis.ai/models/gemini-4-carbon |
| Frontier | Claude Opus 5.5 | 59.1 | 84.7 | https://artificialanalysis.ai/models/claude-opus-5-5 |
| Frontier | GPT-6.2 Sol | 57.3 | — | https://artificialanalysis.ai/models/gpt-6-2-sol |
| Frontier | Claude Sonnet 5.5 | 54.7 | 82.7 | https://artificialanalysis.ai/models/claude-sonnet-5-5 |
| Frontier | Gemini 4 Hydrogen | 54.1 | — | https://artificialanalysis.ai/models/gemini-4-hydrogen |
| Strong | GPT-6.1 Terra | 51.4 | 82.7 | https://artificialanalysis.ai/models/gpt-6-1-terra |
| Strong | Kimi K3.1 Pro | 46.6 | 86.3 | https://artificialanalysis.ai/models/kimi-k3-1-pro |
| Strong | DeepSeek V4.1 Flash | 40.6 | — | https://artificialanalysis.ai/models/deepseek-v4-1-flash |
| Strong | Step 5 | 40.4 | — | https://artificialanalysis.ai/models/step-5 |
| Strong | Claude Haiku 5.5 | 36.5 | 82.7 | https://artificialanalysis.ai/models/claude-haiku-5-5 |
| Strong | GPT-6 Luna | 27.9 | 83.3 | https://artificialanalysis.ai/models/gpt-6-luna |
| Strong | GLM-5.3 Flash | 27.7 | 80 | https://artificialanalysis.ai/models/glm-5-3-flash |
| Strong | Mistral Large 4 | 26.1 | — | https://artificialanalysis.ai/models/mistral-large-4 |
| Strong | DeepSeek V4 Pro | 23.1 | 80.3 | https://artificialanalysis.ai/models/deepseek-v4-pro |
| Capable | Gemini 3.5 Flash-Lite | 11.7 | 76 | https://artificialanalysis.ai/models/gemini-3-5-flash-lite |
| Capable | Qwen3.5 9B | — | 70 | https://artificialanalysis.ai/models/qwen3-5-9b |
| Not rated | Mistral Small 4 | 4.3 | 49.7 | https://artificialanalysis.ai/models/mistral-small-4 |
| Not rated | GPT-OSS 120B | 3.8 | 52 | https://artificialanalysis.ai/models/gpt-oss-120b |
| Not rated | Ministral 3 (3B) | — | 17 | https://artificialanalysis.ai/models/ministral-3-3b |
| Not rated | GPT-OSS 20B | — | 34.7 | https://artificialanalysis.ai/models/gpt-oss-20b |

## Code generation

Scored on Terminal-Bench 4.1. Frontier: 55 or more, and an Intelligence Index of 54 or more. Strong: 40 or more. Capable: 20 or more.

| Tier | Model | Terminal-Bench 4.1 | Source |
| --- | --- | --- | --- |
| Frontier | GPT-6.3 Astra | 66.2 | https://artificialanalysis.ai/models/gpt-6-3-astra |
| Frontier | Gemini 4 Carbon | 66.2 | https://artificialanalysis.ai/models/gemini-4-carbon |
| Frontier | Claude Sonnet 5.5 | 65.2 | https://artificialanalysis.ai/models/claude-sonnet-5-5 |
| Frontier | Gemini 4 Neon | 65.2 | https://artificialanalysis.ai/models/gemini-4-neon |
| Frontier | Claude Fable 5.2 | 61.6 | https://artificialanalysis.ai/models/claude-fable-5-2 |
| Frontier | GPT-6.2 Sol | 60.1 | https://artificialanalysis.ai/models/gpt-6-2-sol |
| Frontier | Claude Opus 5.5 | 59.1 | https://artificialanalysis.ai/models/claude-opus-5-5 |
| Frontier | Gemini 4 Hydrogen | 55.1 | https://artificialanalysis.ai/models/gemini-4-hydrogen |
| Strong | Kimi K3.1 Pro | 68.2 | https://artificialanalysis.ai/models/kimi-k3-1-pro |
| Strong | GPT-6.1 Terra | 56.6 | https://artificialanalysis.ai/models/gpt-6-1-terra |
| Strong | DeepSeek V4.1 Flash | 53 | https://artificialanalysis.ai/models/deepseek-v4-1-flash |
| Strong | Step 5 | 44.4 | https://artificialanalysis.ai/models/step-5 |
| Capable | Claude Haiku 5.5 | 33.3 | https://artificialanalysis.ai/models/claude-haiku-5-5 |
| Capable | GLM-5.3 Flash | 32.8 | https://artificialanalysis.ai/models/glm-5-3-flash |
| Capable | Mistral Large 4 | 24.7 | https://artificialanalysis.ai/models/mistral-large-4 |
| Not rated | DeepSeek V4 Pro | 14.1 | https://artificialanalysis.ai/models/deepseek-v4-pro |
| Not rated | GPT-6 Luna | 12.6 | https://artificialanalysis.ai/models/gpt-6-luna |
| Not rated | Gemini 3.5 Flash-Lite | 1 | https://artificialanalysis.ai/models/gemini-3-5-flash-lite |
| Not rated | Qwen3.5 9B | 0.5 | https://artificialanalysis.ai/models/qwen3-5-9b |
| Not rated | Mistral Small 4 | 0 | https://artificialanalysis.ai/models/mistral-small-4 |
| Not rated | Ministral 3 (3B) | 0 | https://artificialanalysis.ai/models/ministral-3-3b |
| Not rated | GPT-OSS 120B | 0 | https://artificialanalysis.ai/models/gpt-oss-120b |
| Not rated | GPT-OSS 20B | 0 | https://artificialanalysis.ai/models/gpt-oss-20b |

## RAG / Q&A

Scored on Intelligence Index. Frontier: 54 or more. Strong: 35 or more. Capable: 10 or more, or 65 or more on AA-LCR (long-context reasoning).

| Tier | Model | Intelligence Index | AA-LCR (long-context reasoning) | Source |
| --- | --- | --- | --- | --- |
| Frontier | Claude Fable 5.2 | 64.8 | 83.3 | https://artificialanalysis.ai/models/claude-fable-5-2 |
| Frontier | GPT-6.3 Astra | 64 | — | https://artificialanalysis.ai/models/gpt-6-3-astra |
| Frontier | Gemini 4 Neon | 61.5 | — | https://artificialanalysis.ai/models/gemini-4-neon |
| Frontier | Gemini 4 Carbon | 60.1 | — | https://artificialanalysis.ai/models/gemini-4-carbon |
| Frontier | Claude Opus 5.5 | 59.1 | 84.7 | https://artificialanalysis.ai/models/claude-opus-5-5 |
| Frontier | GPT-6.2 Sol | 57.3 | — | https://artificialanalysis.ai/models/gpt-6-2-sol |
| Frontier | Claude Sonnet 5.5 | 54.7 | 82.7 | https://artificialanalysis.ai/models/claude-sonnet-5-5 |
| Frontier | Gemini 4 Hydrogen | 54.1 | — | https://artificialanalysis.ai/models/gemini-4-hydrogen |
| Strong | GPT-6.1 Terra | 51.4 | 82.7 | https://artificialanalysis.ai/models/gpt-6-1-terra |
| Strong | Kimi K3.1 Pro | 46.6 | 86.3 | https://artificialanalysis.ai/models/kimi-k3-1-pro |
| Strong | DeepSeek V4.1 Flash | 40.6 | — | https://artificialanalysis.ai/models/deepseek-v4-1-flash |
| Strong | Step 5 | 40.4 | — | https://artificialanalysis.ai/models/step-5 |
| Strong | Claude Haiku 5.5 | 36.5 | 82.7 | https://artificialanalysis.ai/models/claude-haiku-5-5 |
| Capable | GPT-6 Luna | 27.9 | 83.3 | https://artificialanalysis.ai/models/gpt-6-luna |
| Capable | GLM-5.3 Flash | 27.7 | 80 | https://artificialanalysis.ai/models/glm-5-3-flash |
| Capable | Mistral Large 4 | 26.1 | — | https://artificialanalysis.ai/models/mistral-large-4 |
| Capable | DeepSeek V4 Pro | 23.1 | 80.3 | https://artificialanalysis.ai/models/deepseek-v4-pro |
| Capable | Gemini 3.5 Flash-Lite | 11.7 | 76 | https://artificialanalysis.ai/models/gemini-3-5-flash-lite |
| Capable | Qwen3.5 9B | — | 70 | https://artificialanalysis.ai/models/qwen3-5-9b |
| Not rated | Mistral Small 4 | 4.3 | 49.7 | https://artificialanalysis.ai/models/mistral-small-4 |
| Not rated | GPT-OSS 120B | 3.8 | 52 | https://artificialanalysis.ai/models/gpt-oss-120b |
| Not rated | Ministral 3 (3B) | — | 17 | https://artificialanalysis.ai/models/ministral-3-3b |
| Not rated | GPT-OSS 20B | — | 34.7 | https://artificialanalysis.ai/models/gpt-oss-20b |

## Agentic / multi-step

Scored on AutomationBench (partial score). Frontier: 69 or more, and an Intelligence Index of 54 or more. Strong: 55 or more. Capable: 30 or more.

| Tier | Model | AutomationBench (partial score) | Source |
| --- | --- | --- | --- |
| Frontier | Gemini 4 Neon | 79.3 | https://artificialanalysis.ai/models/gemini-4-neon |
| Frontier | Gemini 4 Carbon | 77.8 | https://artificialanalysis.ai/models/gemini-4-carbon |
| Frontier | Claude Fable 5.2 | 76.4 | https://artificialanalysis.ai/models/claude-fable-5-2 |
| Frontier | GPT-6.3 Astra | 76.2 | https://artificialanalysis.ai/models/gpt-6-3-astra |
| Frontier | Gemini 4 Hydrogen | 76.1 | https://artificialanalysis.ai/models/gemini-4-hydrogen |
| Frontier | Claude Sonnet 5.5 | 71.8 | https://artificialanalysis.ai/models/claude-sonnet-5-5 |
| Frontier | GPT-6.2 Sol | 71.3 | https://artificialanalysis.ai/models/gpt-6-2-sol |
| Frontier | Claude Opus 5.5 | 69.5 | https://artificialanalysis.ai/models/claude-opus-5-5 |
| Strong | DeepSeek V4.1 Flash | 73.4 | https://artificialanalysis.ai/models/deepseek-v4-1-flash |
| Strong | Kimi K3.1 Pro | 73.3 | https://artificialanalysis.ai/models/kimi-k3-1-pro |
| Strong | Step 5 | 65.5 | https://artificialanalysis.ai/models/step-5 |
| Strong | GLM-5.3 Flash | 60.4 | https://artificialanalysis.ai/models/glm-5-3-flash |
| Strong | GPT-6.1 Terra | 60.2 | https://artificialanalysis.ai/models/gpt-6-1-terra |
| Strong | Mistral Large 4 | 57.8 | https://artificialanalysis.ai/models/mistral-large-4 |
| Strong | DeepSeek V4 Pro | 56.7 | https://artificialanalysis.ai/models/deepseek-v4-pro |
| Capable | GPT-6 Luna | 53.2 | https://artificialanalysis.ai/models/gpt-6-luna |
| Capable | Claude Haiku 5.5 | 35.4 | https://artificialanalysis.ai/models/claude-haiku-5-5 |
| Not rated | Gemini 3.5 Flash-Lite | 25 | https://artificialanalysis.ai/models/gemini-3-5-flash-lite |
| Not rated | Mistral Small 4 | 1 | https://artificialanalysis.ai/models/mistral-small-4 |
| Not rated | Qwen3.5 9B | 1 | https://artificialanalysis.ai/models/qwen3-5-9b |
| Not rated | Ministral 3 (3B) | 0.7 | https://artificialanalysis.ai/models/ministral-3-3b |
| Not rated | GPT-OSS 120B | 0.2 | https://artificialanalysis.ai/models/gpt-oss-120b |
| Not rated | GPT-OSS 20B | 0.2 | https://artificialanalysis.ai/models/gpt-oss-20b |

## Where we used judgment

- **The cutoffs.** No benchmark says where "good enough" begins. Frontier is set about 10 points below the leader on the Intelligence Index, which takes in models from OpenAI, Anthropic, and Google and leaves out GPT-6.1 Terra at 51. The lower cutoffs sit in gaps between clusters of scores.
- **The AutomationBench frontier cutoff is 69, not 70.** Claude Opus 5.5 scores 69.5 and sits with the frontier group on every other measure. A round 70 would have excluded it by half a point.
- **A general floor for frontier.** Kimi K3.1 Pro has the highest Terminal-Bench score in the table but an Intelligence Index of 47, so it is rated Strong for code. One benchmark should not be enough to replace a frontier model someone said they must keep.
- **The index as a stand-in.** Artificial Analysis has no separate score for chat, classification, summarisation, or RAG that covers every model here. The index is a general measure and is harder than most classification work, so small models can qualify for those tasks through IFBench or AA-LCR instead.
- **Effort settings.** Most scores are from each model's highest reasoning effort. At low effort they drop a lot: GPT-6 Luna scores 28 at max and 10 at low. We first set the Strong cutoff for chat and RAG at 25, which let Luna replace a frontier model for "good enough" chat. Short replies imply low effort, so we raised it to 35.
- **Missing scores.** A dash means no published score. A missing score never helps a model: it counts as zero.
- **Older models.** Models kept only as a "current model" choice are not rated, and are never recommended.
