# Go to market

## Who it is for

The first engineering lead at a seed to Series A software company, with 5 to 40 people and $2,000 to $50,000 a month going to LLM APIs. They chose the model, they own the bill, and they can change both without a committee. At smaller companies this is the technical founder. At larger ones a platform team already does this work.

## The moment they need it

Finance forwards an invoice that is up 40% on last month and asks why. Or a launch goes well and the founder sees that each new user costs more than they pay. That day they search for things like:

- "reduce openai api costs"
- "cheaper alternative to [the model they use] for classification"
- "prompt caching vs batch api pricing"
- "llm cost calculator"

Existing calculators answer "what does this model cost?" The question they have is "which of my jobs is on the wrong model?"

## Where they are

- Hacker News, especially threads on model launches and price changes
- Reddit: r/LocalLLaMA, r/OpenAI, r/ClaudeAI, r/SaaS
- Discord and Slack groups: Latent Space, MLOps Community, and the provider and framework developer servers
- Newsletters: Latent Space, TLDR AI, Ben's Bites, The Pragmatic Engineer
- X: people who post price comparisons on the day a model ships

## First 100 users in 30 days, with no paid budget

A user here is someone who creates a report from their own workload.

**Week 1: 30 by hand.** List 150 companies whose job posts or engineering blogs mention LLM features in production. Write to the engineering lead with one sentence about their product and an example report for a workload like theirs. Expect about 1 in 5 to try it. Offer a 15-minute walkthrough and fix what confuses them.

**Week 2: 40 from launches.** Post a Show HN titled "I checked what 30 teams overpay for LLMs", with the method and the awkward findings, including the cases where we said to change nothing. Answer every comment that day. Put it on Product Hunt the following week, once the first complaints are fixed.

**Weeks 3 and 4: 30 from being useful.** Answer existing cost questions on Reddit and Discord with the calculation in the reply and the report link underneath. Publish a short post within a day of any price change, showing which workloads should move. Send that post to the newsletters above, since it is news and not an advert.

Every report carries a "Check your own bill" link and a preview image with the savings figure. I would not plan on this for the first 100. It is measured from day one to see if it is real.

## The channel only Meterline has

Meterline's gateway sees which model served each request, what it cost, and whether the result was accepted or retried. No calculator has that. Published monthly with customer names removed, it becomes "what share of production classification traffic runs on small models, and what happens to retry rates". That would be cited by the same newsletters, and it would replace our weakest input: the assumed share of easy requests. Customers must agree to it in their contract first.

Existing customers are the second half. Each gets a monthly report of what routing saved them, at a link they can forward.

## A good first week

| Measure | Target |
| --- | --- |
| Visitors | 1,000 |
| Reports created | 250 (25%) |
| Reports with savings over $1,000 a month | 30 (12%) |
| Emails left | 35 |
| Calls requested | 3 |
| Reports opened by someone else | 25 |

If people create reports but nobody with a large bill does, the tool works and the audience is wrong. I would change the channel before the product.
