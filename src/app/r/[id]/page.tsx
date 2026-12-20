import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LeadForm } from "@/components/lead-form";
import { LeverChart } from "@/components/lever-chart";
import { Share } from "@/components/share";
import { getModel, PROVIDERS } from "@/lib/catalog/models";
import { QUALITIES, TASKS, tierName } from "@/lib/catalog/tiers";
import { CACHE_HIT_RATE } from "@/lib/engine/cost";
import { EASY_SHARE, prefixTooShort, type LineResult, type Report } from "@/lib/engine/optimize";
import { count, day, percent, rate, usd } from "@/lib/format";
import { loadReport } from "@/lib/server/reports";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

const shareText = (r: Report) =>
  r.verdict === "efficient"
    ? "Our LLM bill is already lean. Check yours:"
    : `We could cut ${percent(r.monthlySavings, r.currentCost)} of our LLM bill, about ${usd(r.annualSavings)} a year. Check yours:`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const saved = await loadReport((await params).id);
  if (!saved) return { title: "Report not found" };
  const { report } = saved;
  const title = report.verdict === "efficient" ? "This LLM bill is already lean" : `${usd(report.annualSavings)} a year in LLM savings`;
  const description = `From ${usd(report.currentCost)} to ${usd(report.optimisedCost)} a month. See the changes, then check your own bill.`;
  return {
    title,
    description,
    // Links are for people the owner shares them with, not for search results.
    robots: { index: false },
    openGraph: { title, description, url: `/r/${saved.id}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

function Line({ result, index }: { result: LineResult; index: number }) {
  const { line } = result;
  const current = getModel(line.modelId);
  const target = getModel(result.targetModelId);
  return (
    <article className="line">
      <h3>{index + 1}. {TASKS[line.task]}</h3>
      <p className="muted small num">
        {count(line.requestsPerMonth)} requests a month, {count(line.inputTokens)} tokens in and {count(line.outputTokens)} out. {QUALITIES[line.quality]}.
      </p>
      <dl className="change num">
        <div><dt>Now</dt><dd>{current.name}<span className="cost">{usd(result.currentCost)} a month</span></dd></div>
        <div><dt>Change</dt><dd>{result.changes.join(". ")}.<span className="cost">{usd(result.optimisedCost)} a month</span></dd></div>
        <div><dt>Saves</dt><dd className="saving">{usd(result.savings)}</dd></div>
      </dl>
      <p>{result.reason}</p>
      {current.retires && (
        <p className="notice small" style={{ marginTop: "0.75rem" }}>{PROVIDERS[current.provider].name} shuts {current.name} down on {day(current.retires.on)}, so this workload has to move by then. <a href={current.retires.url}>See the announcement</a>.</p>
      )}
      {prefixTooShort(target.id, line) && (
        <p className="muted small">We did not count caching: {target.cache ? `the repeated part is shorter than the ${count(target.cache.minTokens)} tokens we require for ${target.name}` : `${target.name} has no cached price`}.</p>
      )}
      <div className="table-wrap" style={{ marginTop: "1rem" }} tabIndex={0} role="region" aria-label={`Model options for workload ${index + 1}`}>
        <table>
          <thead><tr><th scope="col">Best options</th><th scope="col">Quality tier</th><th scope="col" className="num">In / out per 1M</th><th scope="col" className="num">Monthly cost</th><th scope="col">Trade-off</th></tr></thead>
          <tbody>
            {result.options.map((o) => {
              const m = getModel(o.modelId);
              return (
                <tr key={o.modelId}>
                  <th scope="row">{m.name}{o.recommended && <span className="tag good">Our pick</span>}</th>
                  <td>{tierName(o.tier)}</td>
                  <td className="num">{rate(m.rates.input)} / {rate(m.rates.output)}</td>
                  <td className="num">{usd(o.monthlyCost)}</td>
                  <td>{o.tradeOff}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
}

export default async function ReportPage({ params }: Props) {
  const saved = await loadReport((await params).id);
  if (!saved) notFound();
  const { report, id, pricesCheckedOn } = saved;
  const efficient = report.verdict === "efficient";
  const retiring = report.lines.some((l) => getModel(l.line.modelId).retires);
  const routed = report.lines.filter((l) => l.routedModelId);
  const notes = [...new Set(report.lines.map((l) => getModel(l.targetModelId)).filter((m) => m.note).map((m) => `${m.name}: ${m.note}`))];

  return (
    <div className="wrap">
      <div className="headline num">
        <h1>{efficient ? "This setup is already efficient. Left to save a year:" : "You could save, a year:"}</h1>
        <p className="figure">{usd(report.annualSavings)}</p>
        {!efficient && <p style={{ marginBottom: "1.25rem" }}>At list prices, if the new models pass your own tests.</p>}
        <dl className="pair">
          <div><dt>You pay now</dt><dd>{usd(report.currentCost)}/mo</dd></div>
          <div><dt>After the changes</dt><dd>{usd(report.optimisedCost)}/mo</dd></div>
          <div><dt>Monthly saving</dt><dd>{usd(report.monthlySavings)} ({percent(report.monthlySavings, report.currentCost)})</dd></div>
        </dl>
      </div>
      <div className="row between no-print" style={{ marginTop: "1.25rem" }}>
        <Share url={`${SITE_URL}/r/${id}`} text={shareText(report)} />
        <Link href={`/?from=${id}#start`}>Check your own bill</Link>
      </div>

      {report.verdict === "large" && (
        <section className="cta no-print">
          <div className="stack">
            <h2>Let Meterline do the switching</h2>
            <p>Our gateway sends each request to the cheapest model that can handle it, so you can capture these savings without rebuilding your integration.</p>
            <p>Our capacity is also 20% off list price. On what is left after these changes, that is another {usd(report.commitSavings)} a month, not included in the figure above.</p>
          </div>
          <LeadForm reportId={id} kind="call" button="Book a call with Meterline" done="Thanks. Meterline will email you to set a time." />
        </section>
      )}

      {efficient && (
        <section className="panel grid">
          <div className="stack">
            <h2>{retiring ? "Little to save, but one thing to plan" : "Nothing here needs fixing"}</h2>
            <p>The changes we found are worth {usd(report.monthlySavings)} a month, which probably costs more in engineering time than it saves. Prices move often, so it is worth checking again when they do.</p>
          </div>
          <LeadForm reportId={id} kind="price_alert" button="Tell me when prices drop for my stack" done="You are on the list." />
        </section>
      )}

      <section>
        <h2>Where the savings come from</h2>
        <LeverChart report={report} />
      </section>

      <section>
        <h2>What to change</h2>
        {report.lines.map((l, i) => <Line key={i} result={l} index={i} />)}
      </section>

      {!efficient && (
        <section className="panel grid no-print">
          <div className="stack">
            <h2>Keep this report</h2>
            <p>We will email you the link. Your address never appears on this page.</p>
          </div>
          <LeadForm reportId={id} kind="report" button="Email me this report" done="Saved." />
        </section>
      )}

      <section className="stack">
        <h2>What this assumes</h2>
        <ul className="plain">
          <li>List prices checked on {pricesCheckedOn}: {Object.values(PROVIDERS).map((p, i) => <span key={p.name}>{i > 0 && ", "}<a href={p.pricingUrl}>{p.name.replace(" (open-weight)", "")}</a></span>)}.</li>
          <li>A new model writes about as many tokens as your current one. Models that think before answering can write more, so compare real usage in a test.</li>
          <li>When caching applies, {CACHE_HIT_RATE * 100}% of the repeated tokens are cache hits. Sparse traffic will get less.</li>
          {routed.length > 0 && <li>The share of easy requests is our assumption: {[...new Set(routed.map((l) => `${EASY_SHARE[l.line.task] * 100}% for ${TASKS[l.line.task].toLowerCase()}`))].join(", ")}. It is a cautious reading of the <a href="https://lmsys.org/blog/2024-07-01-routellm/">RouteLLM study</a>, which cut costs by 35% to 85% at 95% of GPT-4 quality.</li>}
          <li>Quality tiers use scores from <a href="https://artificialanalysis.ai/models">Artificial Analysis</a>, mostly at each model&apos;s highest effort setting. Try 100 of your own requests before you switch.</li>
          {notes.map((n) => <li key={n}>{n}</li>)}
          <li>Meterline&apos;s 20% discount would take off a further {usd(report.commitSavings)} a month. It is not in the totals.</li>
        </ul>
      </section>
    </div>
  );
}
