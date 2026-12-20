# Build log

## Day 1 — 2026-12-16
**Hours worked:** <!-- TODO: your real hours -->
**Shipped today:** Price and benchmark catalog for 7 providers, cost engine, plain-English intake with validation, report page with link preview, lead capture, rate limits and spend cap, 38 tests, CI workflow, first drafts of the documents, a demo video, and the first deployment with Gemini and Neon.
**Learned:** Several providers already cache repeated prompts automatically, so "turn on caching" is often not a saving at all. Together limits its batch discount to audio models, and Groq does not combine batch and cache discounts.
**Stuck on:** Where "good enough" begins. A cutoff of 25 on the Intelligence Index let GPT-6 Luna replace a frontier model for chat, although its score drops from 28 to 10 at low effort. Raised the cutoff to 35 for chat and RAG.
**Tomorrow:** Book customer conversations.

Assumptions made today:

- Groq sells its Llama models through sales only, so the open-weight models are ones with public prices on Together and Groq.
- DeepSeek has no batch discount. Its half-price off-peak hours are treated as the discount for work that can wait.
- Meterline's 20% applies to every provider's list price, after the other changes.
- "Save the report" means emailing the link. The report itself is saved as soon as it is created, so that it has a URL.

## Day 2 — 2026-12-17
**Hours worked:** <!-- TODO: your real hours -->
**Shipped today:** The five usage events planned in METRICS.md, with no personal data: form started, intake result, report created, lead submitted, and estimate edited. Report links now carry the report they came from, so we can see if sharing brings anyone in. Contacted founders for customer conversations, and one has confirmed they use LLM APIs.
**Learned:** The "Check your own bill" link on reports had no way to show where a visitor came from, so the sharing loop could not have been measured.
**Stuck on:** Report emails. They need a Resend key and a verified domain, so leads are saved but no email goes out yet.
**Tomorrow:** Hold the first customer conversation and turn on report emails.

## Day 3 — 2026-12-18
**Hours worked:** <!-- TODO: your real hours -->
**Shipped today:** An HTML version of the report email next to the plain text one, and tests for it: the report link, running without a key, and a provider that refuses or times out. Also fixed a Next.js warning about smooth scrolling between pages.
**Learned:** Adding Resend through Vercel needs a domain you own, even on the free plan. Resend's shared test address only delivers to the account owner, so it would not work for real visitors.
**Stuck on:** There is no domain yet, so the email is tested against a stand-in and has not been sent for real.
**Tomorrow:** Get a domain, send the first real report email, and hold a customer conversation.

## Day 4 — 2026-12-19
**Hours worked:** <!-- TODO: your real hours -->
**Shipped today:** Usage CSV import. The file is read in the browser, totals are scaled to a 30-day month, and anything the file does not say is marked as an estimate. Posted publicly on X to find people to interview, and got a first reply from someone who used LLM APIs in a project that is now archived.
**Learned:** OpenAI and Anthropic both offer CSV exports but do not document the column names, so the import accepts several names and says so when it cannot find them.
**Stuck on:** The import has only been tested on files I wrote, not on a real export. Customer conversations are slow: messages are seen but few people answer.
**Tomorrow:** Finish the customer conversations, try the import with a real export, and turn on email if the domain is ready.

## Day 5 — 2026-12-20
**Hours worked:** <!-- TODO: your real hours -->
**Shipped today:** Compared the input and output prices of every model with the official pages, and all still match. Reports now warn when the current model is being shut down. The description box switches to a backup model when the first is out of free quota. New screenshots.
**Learned:** OpenAI closes GPT-4o, GPT-4o mini, and GPT-4.1 on 14 January 2027. For small bills our report said "Keep it as it is" for these models, which was bad advice. The engine now always names a model to move to.
**Stuck on:** Gemini's free tier allows 500 requests a day for the whole Google project, and it ran out today although the live app had used only one. The key needs a project of its own. Customer conversations are still not finished.
**Tomorrow:** Finish the conversations and the retro, run one last check of the live site, and submit.

## Day 6 — 2026-12-21
**Hours worked:**
**Shipped today:**
**Learned:**
**Stuck on:**
**Tomorrow:**
