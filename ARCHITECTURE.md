# Architecture

```mermaid
flowchart TD
  subgraph Browser
    D[Description box] 
    F[Form, saved in localStorage]
  end
  subgraph Server[Next.js on Vercel]
    I["/api/intake"]
    R["/api/reports"]
    L["/api/leads"]
    P["/r/:id page and preview image"]
    E[Cost engine]
  end
  DB[(Postgres)]
  LLM[LLM provider]
  M[Resend]

  D --> I
  I -->|1. rate limit, reserve spend| DB
  I -->|2. one call| LLM
  I -->|3. validated lines| F
  F -->|reviewed by the user| R
  R --> E
  E -->|result| DB
  DB --> P
  P --> L
  L --> DB
  L --> M
```

## From description to report

1. The browser sends the description to `/api/intake`. The server checks its length, counts the request against a per-IP limit, and reserves the call's worst-case cost in Postgres. If any of these fail, it returns a message and never calls the model.
2. The model returns JSON constrained by a schema. The server parses it again with Zod, which checks the ranges the provider does not enforce, then marks every number it cannot find in the user's own text as an estimate.
3. The browser fills the form and labels the estimates. No cost has been calculated yet. The user edits and submits. If step 1 or 2 failed, the same form is there to fill in by hand.
4. `/api/reports` validates the workload and runs the cost engine. The engine is a pure function over the price catalog, so the same input always gives the same report.
5. The workload and the result are saved under a random 72-bit ID. The report page and its preview image read that row. The result is stored and not recomputed, so a link shared today shows the same numbers after prices change.
6. If the visitor leaves an email, it goes in a separate `leads` table. The report page never reads that table, so there is no code path that could show an email or company name publicly. Workload labels people might type are not sent either.

## Cost engine

Levers are applied in this order:

| Order | Lever | Why here |
| --- | --- | --- |
| 1 | Cheaper model | It sets the prices every later step depends on. |
| 2 | Routing | It also decides which model serves a request, so it must come before token discounts. |
| 3 | Caching | It changes the price of some input tokens on the chosen models. |
| 4 | Batch | It discounts whatever remains, and it knows which providers refuse to combine it with caching. |
| 5 | Committed capacity | 20% off what is left. Shown separately and never in the headline. |

The order is for crediting savings. The choice itself looks at the final cost: every eligible model is priced with all levers on, and we pick the cheapest. Among models within 5% of it, we prefer the higher tier, then the current provider. A switch must save at least 10% and $10 a month over staying put with the other levers on, because a migration is not free.

Assumptions shown to the user: 90% of repeated tokens hit the cache, a new model writes as many tokens as the old one, and a fixed share of requests is easy enough to route. That share runs from 15% for agentic work to 50% for classification. RouteLLM reports 35% to 85% lower cost at 95% of GPT-4's quality, depending on the benchmark (https://lmsys.org/blog/2024-07-01-routellm/). We stay low for agentic and code work because one bad step can spoil the rest. Routing is off by default for "must stay frontier".

## Why this stack

- **Next.js and React.** The report needs server-rendered metadata and a generated image per URL, and the form needs a lot of client state. One framework does both, and the API routes keep the LLM key off the client.
- **TypeScript, with Zod at the edges.** The same schema checks the form, the API body, and the model's output.
- **Postgres.** The spend cap needs an atomic "add this only if it stays under the limit", which is one SQL statement. Neon runs it in production, and an embedded build of the same database runs it in tests.
- **Plain CSS.** There are two pages. A component library would add weight to the page people judge on a phone.

## Importing a usage CSV

The file is read in the browser and never sent to the server. OpenAI and Anthropic do not document the headers of their console exports, so `src/lib/usage-csv.ts` accepts several names for each column, including those in the providers' usage APIs. It has been tested on files written to match those names, not yet on a real export. If the columns are missing, it says so. Models without a price in the catalog are listed, not swapped for a similar one. If the file has no request count, we assume 5,000 input tokens per request and mark the result as an estimate. The token totals, which set the cost, do not change.

## Keeping LLM cost and latency bounded

| Bound | Value |
| --- | --- |
| Description length | 1,500 characters |
| Output tokens | 3,000 |
| Timeout | 12 seconds in total. The only second call is to a backup model when the first is out of quota |
| Per IP | 10 descriptions an hour |
| Per day, all visitors | $3 by default, never above $5 |

The worst-case cost counts each byte of the prompt as a token, which overestimates on purpose. It comes to about $0.0099 a call at Gemini 3.5 Flash-Lite prices, so the default cap allows about 300 descriptions a day. When the cap is reached, visitors see a message and use the manual form until midnight UTC. Nothing else in the app uses the LLM.

Two limits are outside the code. The cap is only as right as `LLM_INPUT_PRICE` and `LLM_OUTPUT_PRICE`, and a matching budget should be set in the provider's console as a second barrier.

Other limits: 40 reports and 8 lead submissions an hour per IP, 5 emails a day per address, a hidden field that catches simple bots, and a maximum request size. On Vercel the client IP comes from a header the platform sets. On another host, check that the proxy overwrites `x-real-ip`.

## At 10,000 reports a day

Ten thousand small inserts are easy for Postgres. What would change:

1. **Intake budget.** If half the visitors use the box, that is 5,000 calls, or about $49 a day of reservations. The $5 rule would block most of them. We would reconcile reservations with the usage the provider reports, then cache results for identical descriptions.
2. **Rate limits.** Move the counters to Redis. They are the most frequent writes and do not need to be durable.
3. **Report pages.** A saved report never changes, so cache the page and image at the edge. One popular link then costs one database read.
4. **Email.** Send from a queue with retries. Today a failed send is reported to the user and not retried.
5. **Prices.** Check the pricing pages on a schedule and open a pull request when one changes. Editing by hand will not last, and wrong prices are the fastest way to lose trust.
6. **Migrations.** Replace create-on-first-use tables with versioned migrations.
