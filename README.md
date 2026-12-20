# Tokentrim

Tokentrim is a free web app that finds the waste in an LLM bill. An engineer or founder describes what they run or imports a usage CSV, checks the numbers, and gets a shareable report: what they pay now, which cheaper models would do the job, and what caching, batching, and routing would save. It is a lead-generation tool for Meterline, a fictional company that sells discounted LLM capacity.

- **Live app:** https://tokentrim-mu-sandy.vercel.app
- **Demo video:** [docs/demo.mp4](docs/demo.mp4) (79 seconds, captioned)

## Screenshots

The form after reading a description:

![Workload form with estimated values marked](docs/screenshots/form.png)

A report:

![Savings report with headline figures, chart, and per-workload changes](docs/screenshots/report.png)

The preview image shown when a report link is shared:

![Link preview with the yearly saving](docs/screenshots/share-preview.png)

## Quick start

You need Node 22 or later.

```bash
npm install
cp .env.example .env.local   # every value is optional in development
npm run dev                  # http://localhost:3200
```

With nothing configured, the app uses an embedded Postgres stored in `.data`, the description box falls back to the manual form, and leads are saved without sending email.

```bash
npm test              # unit tests
npm run lint
npm run typecheck
npm run docs:pricing  # regenerate PRICING_SOURCES.md and MODEL_TIERS.md after editing prices
```

### Environment variables

| Name | Needed for | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Production | Any Postgres. Tables are created on first use. |
| `LLM_API_KEY` | Description box | A Gemini key from Google AI Studio. Without it, people use the manual form. On the free tier, Google may use the text to improve its products. |
| `LLM_BASE_URL`, `LLM_MODEL` | Description box | Any OpenAI-compatible endpoint with JSON schema output. Defaults to Gemini and `gemini-3.5-flash-lite`. |
| `LLM_BACKUP_MODEL` | Description box | Used once when the main model is out of quota. It must not cost more than `LLM_MODEL`. |
| `LLM_INPUT_PRICE`, `LLM_OUTPUT_PRICE` | Spend cap | USD per 1M tokens. Change these when you change the model, or the cap will be wrong. |
| `LLM_DAILY_CAP_USD` | Spend cap | Defaults to 3. Code clamps it to 5. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Report emails | The sender domain must be verified in Resend. |
| `NEXT_PUBLIC_SITE_URL` | Links and previews | The public origin, set before building. |
| `RATE_LIMIT_SALT` | Privacy | Any long random string. IP addresses are hashed with it. |

### Deploy

On Vercel: import the repository, add a Neon Postgres database, set the variables above, and deploy. No build settings need changing.

## Decisions

1. **Savings are credited in sequence, not added up.** We choose the model first, then price routing, caching, and batch on that model. Each lever gets credit only for what the one before left. The parts always sum to the total, but the caching bar looks small next to what a "turn on caching" calculator would claim.
2. **We ask what the user already does.** OpenAI's older models, Gemini, DeepSeek, Together, and Groq cache shared prefixes automatically. Calling that a saving would be false, so the form ticks "already caching" for those models. It costs one more question and lowers many headline numbers.
3. **Tiers come from scores and cutoffs, not from a hand-made list.** Anyone can dispute a cutoff and see what changes. The cost is that a general benchmark stands in for tasks such as summarisation, which have no score of their own covering every model.
4. **Every report is saved when it is created, before any email.** This gives each one a link that can be shared straight away. We store more rows from people who never come back, but those rows hold no personal data.
5. **The spend cap reserves the worst case and never refunds it.** Each call reserves its maximum possible cost in Postgres before it is made. Real calls cost less, so the cap is reached early, but no burst of parallel requests or slow response can pass it. If the database is down, the description box is off.

## Where to look

| Path | What it holds |
| --- | --- |
| `src/lib/catalog` | Prices, benchmark scores, and tier rules |
| `src/lib/engine` | Cost calculation and recommendations, with no I/O |
| `src/lib/intake` | Prompt, schema, validation, and the LLM call |
| `src/lib/server` | Database, limits, email, and saved reports |
| `src/app`, `src/components` | Pages, API routes, and interface |

The other documents are [architecture](ARCHITECTURE.md), [tests](TESTS.md), [pricing sources](PRICING_SOURCES.md), [model tiers](MODEL_TIERS.md), [prompts](PROMPTS.md), [build log](BUILD_LOG.md), [retro](RETRO.md), [go-to-market](GTM.md), [unit economics](UNIT_ECONOMICS.md), [customer conversations](CUSTOMER_CONVERSATIONS.md), [landing copy](LANDING_COPY.md), and [metrics](METRICS.md).
