# Unit economics

Every input here is an assumption. None is measured yet.

## What a customer is worth

| Assumption | Value |
| --- | --- |
| Customer's LLM spend at list price, after the report's changes | $12,000 a month |
| Meterline charges 20% off list | $9,600 a month, $115,200 a year |
| Gross margin on that | 15% |
| Gross profit | $1,440 a month |
| Average customer life | 24 months (about 4% leave each month) |
| **Lifetime gross profit** | **$34,560** |

Margin is thin because Meterline resells capacity. It must buy at about 32% off list to sell at 20% off and keep 15%.

The tool also shrinks what Meterline sells. A company paying $30,000 a month that cuts 60% is a $12,000 customer. That is why the figure above is spend after the changes.

## The funnel

| Step | Rate | Per 1,000 reports |
| --- | --- | --- |
| Visit to report | 25% | (4,000 visits) |
| Report shows over $1,000 a month in savings | 12% | 120 |
| Of those, books a call | 10% | 12 |
| Of those, becomes a customer | 20% | 2.4 |

## Acquisition cost by channel

Time is costed at $75 an hour. LLM cost is ignored, at under $0.01 a description.

| Channel | Hours | Cost | Reports | Customers | Cost per customer |
| --- | --- | --- | --- | --- | --- |
| Show HN and Product Hunt | 30 | $2,250 | 1,000 | 2.4 | $938 |
| Newsletter coverage of price changes | 15 | $1,125 | 500 | 1.2 | $938 |
| Gateway data report | 80 | $6,000 | 750 | 1.8 | $3,333 |
| Reddit and Discord answers | 40 | $3,000 | 300 | 0.72 | $4,167 |
| Direct outreach | 60 | $4,500 | 30 | 0.9 | $5,000 |
| **Total** | **225** | **$16,875** | **2,580** | **7.0** | **$2,404** |

Direct outreach uses its own rates, because the companies are chosen by hand: 50% qualify, 30% of those book, 20% of those buy.

Selling costs more on top. Five calls for each customer won, at 1.5 hours each, plus 20 hours of onboarding is 27.5 hours, or $2,063. Full cost per customer is about **$4,467**. That is paid back in 3.1 months of gross profit, and lifetime value is 7.7 times cost.

## What conversion it needs

Marketing costs $6,541 per 1,000 reports ($16,875 / 2.58). Each customer brings $34,560 less $2,063 of selling cost, or $32,497.

Break-even is 6,541 / 32,497 = **0.2 customers per 1,000 reports**. The plan has 2.4. Holding the other rates, the tool still breaks even if:

- only 1 in 120 qualified reports books a call, instead of 1 in 10, or
- only 1 in 60 calls becomes a customer, instead of 1 in 5.

Volume is the harder part.

## What $1M ARR in 18 months would take

1. $1,000,000 / $115,200 is 8.7 customers still paying at month 18.
2. They join evenly, so the average one has had 9 months to leave. At 4% a month about 30% go, which means signing 13.
3. 13 / 0.0024 is about 5,400 reports, or 21,700 visits. That is **300 reports a month for 18 months**.

What would have to be true:

- Price changes keep giving us a reason to be in front of people. One launch brings about 1,000 reports. The other 4,400 must come from steady coverage.
- At least 12% of reports come from teams with real spend. If hobbyists push that to 4%, we need 16,000 reports.
- Meterline can fund capacity commitments at a 15% margin.

ARR flatters a reseller. Nine customers give $1M in revenue and about $150,000 in gross profit. $1M of *gross profit* needs 58 customers, and this tool would not get there alone.

## What I would check first

The 12% qualification rate and the 10% booking rate, in that order. Both can be read from the first 500 reports, before anyone signs.
