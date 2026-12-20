# Tests

Run everything with `npm test`. No network, API keys, or database are needed. One file only: `npx vitest run tests/engine.test.ts`.

CI runs lint, type-check, tests, and a build on every push to `main`.

## `tests/engine.test.ts`: cost engine

| Test | What it covers |
| --- | --- |
| multiplies requests by input and output list prices | Base cost, checked by hand |
| charges the long-prompt rate for the whole request above the threshold | Higher price tiers |
| prices cached input as 90% reads and 10% writes | Cache read and write prices |
| does not cache a prefix below the model's minimum | Minimum prefix length |
| does not stack cache and batch discounts where the provider does not | Groq's rule |
| gives no batch discount where none is published | Together's chat models |
| **never double-counts: levers sum exactly to the saving** | Two lines with every lever active |
| **prices caching on the recommended model, not the one being replaced** | The false saving the brief warns about |
| only moves frontier work to frontier-tier models | Quality requirement, and no routing |
| respects excluded providers and context limits | Candidate filtering |
| says an efficient setup is efficient | No invented savings |
| does not credit caching or batch that is already in use | No invented savings |
| keeps Meterline's 20% out of the headline | Committed capacity is separate |
| never says to keep a model that is about to shut down | GPT-4o and GPT-4.1 close on 14 January 2027 |
| never recommends a model that costs more, across a spread of inputs | 48 combinations |

## `tests/intake.test.ts`: LLM output and the LLM call

| Test | What it covers |
| --- | --- |
| accepts valid output and converts it to workload lines | Valid path |
| rejects ... (7 cases) | Not JSON, unknown model, negative volume, percentage above 100, number as text, extra field, no lines |
| marks numbers the user never wrote as inferred, even when the model does not | Wrong "stated" claims |
| recognises a daily rate as the source of a monthly volume | Unit conversion |
| marks a chat volume as inferred when the user counted chats, even if another number matches | A wrong match found with live output |
| marks the model as inferred unless the user named that version | "GPT-4-class" is a guess, "GPT-4o" is not |
| marks a converted nightly volume as inferred | Per night or per month is ambiguous |
| reads the number formats people type | 40k, 1.2m, 200,000, 3 million |
| returns lines on success | Client, with a stand-in for the provider |
| falls back on invalid output, provider errors, and timeouts | All three failures |
| uses the backup model once when out of quota, and never after other errors | Running out of free quota |
| is off without a key, and has a small known worst-case cost | AI-off mode and cost bound |

## `tests/limits.test.ts`: abuse protection

These run against an embedded Postgres, so they test the real SQL.

| Test | What it covers |
| --- | --- |
| stops spending at the daily cap, even for parallel calls | Atomic reservation |
| refuses a single call larger than the cap | Cap edge |
| never lets configuration raise the cap above $5 | Clamp, and bad values |
| blocks a key after its limit without affecting others | Rate limiting |

## `tests/events.test.ts`: usage events

| Test | What it covers |
| --- | --- |
| separates shared reports, other sites, and direct visits | Where visitors come from |
| refuses events that carry anything extra, such as an email | No personal data |
| stores bands that line up with the report's $50 and $1,000 thresholds | Exact bills are not stored |

## `tests/email.test.ts`: the report email

The provider is replaced with a stand-in, so these tests send nothing.

| Test | What it covers |
| --- | --- |
| links to the report in both the plain and the HTML version | Email contents |
| does not call the provider when email is not set up | Running without a key |
| reports a refusal or a timeout as not sent, without logging the address | Honest failure and privacy |

## `tests/usage-csv.test.ts`: importing usage files

| Test | What it covers |
| --- | --- |
| reads quoted cells, a byte order mark, and Windows line endings | CSV parsing |
| adds up days per model and scales them to 30 days | Totals, dates, and batch share |
| keeps the same cost when the file has no request count, and marks the estimate | Missing columns |
| turns cached tokens back into a repeated share, with caching already in use | No double-counted caching |
| names models it has no price for instead of swapping in a similar one | Unknown models |
| explains a cost export, an empty file, and a file with no usage | Clear errors |

## `tests/docs.test.ts`: documents match the code

| Test | What it covers |
| --- | --- |
| PRICING_SOURCES.md and MODEL_TIERS.md match the catalog | Generated files are current |
| PROMPTS.md contains the prompt that ships | Prompt document is current |
| every provider offers a flagship and a smallest model, and cached reads cost less than input | Catalog checks |

## Not covered

There are no browser tests. The live LLM and email providers are never called from tests.
