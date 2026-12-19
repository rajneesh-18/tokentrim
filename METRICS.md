# Metrics

## North Star: qualified reports per week

A qualified report is one created from someone's own workload that shows more than $1,000 a month in savings.

It is the point where both sides have something. The visitor has learned something worth money, and Meterline has met a company it could sell to. Most people will use this a few times a year, so daily or monthly active users would measure nothing. Total reports would reward traffic from hobbyists. Calls booked matters more to the business, but at about three a week it is too small to steer by.

It has a weakness: it goes up if we inflate savings. So I would watch one check beside it: of the people who tell us they tried a recommendation, how many kept it. If that falls, a rising North Star is bad news.

## Three inputs that drive it

1. **Report completion rate:** visitors who start the form and create a report. This is the product's job. If it is low, token counts are probably the obstacle.
2. **Share of reports from teams spending over $2,000 a month.** This is the channel's job. It separates "the wrong people came" from "the product failed".
3. **New reports per shared report.** This shows whether the link and preview image bring anyone in. Above 0.2, sharing is worth designing for. Near zero, it is decoration.

## What I would instrument first

Five events, with no personal data:

1. `form_started`, with where the visitor came from
2. `intake_result`: worked, invalid, unavailable, or capped
3. `report_created`, with spend band, savings band, and the shared report that led here, if any
4. `lead_submitted`, with its kind
5. `estimate_edited`, with the field name

The last one is the least obvious and the most useful. If people always correct our guess for input tokens, the default in the prompt is wrong, and so is every report where nobody corrected it.

These were added on day 2. Amounts are stored in bands and the referrer as a host name only. The North Star is one query: count `report_created` events where savings are over $1,000.

## What would change my direction

- **After 500 reports, fewer than 5% are qualified.** The plan assumes 12%. At 5%, the audience does not have Meterline's problem, and I would stop general launches and only do direct outreach.
- **After 50 qualified reports, fewer than 2 calls.** The savings are real but people do not want a sales call to get them. I would replace the call with self-serve gateway signup.
- **Form completion under 15% with the description box working.** People cannot describe their usage even in words. CSV import from provider consoles is there as a second route, so I would move it above the box.
