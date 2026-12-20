import type { Metadata } from "next";
import { Calculator } from "@/components/calculator";
import { CHECKED_ON, getModel } from "@/lib/catalog/models";
import { buildReport } from "@/lib/engine/optimize";
import { usd } from "@/lib/format";
import { defaultLine, type Workload } from "@/lib/workload";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const SAMPLE: Workload = {
  excludedProviders: [],
  lines: [
    { ...defaultLine(), modelId: "gpt-5.5", requestsPerMonth: 120_000, inputTokens: 4000, prefixPct: 60, cachingInUse: true },
    { ...defaultLine(), modelId: "gpt-5.5", task: "classification", quality: "cheapest", requestsPerMonth: 200_000, inputTokens: 700, outputTokens: 40, prefixPct: 50, deferrablePct: 100, cachingInUse: true },
  ],
};

const FAQ = [
  ["Is my data stored?", "We store the numbers you enter (models, volumes, and results) so your report has a link. The text you type in the description box goes to Google's Gemini API to be turned into form fields. We do not save it, but Google may keep it and use it to improve its products, so leave out anything confidential. A usage CSV is read in your browser and never uploaded. We also count anonymous events, such as a form being started and which site you came from. Your email and company name are stored only if you submit them, and they never appear on the shared page."],
  ["How accurate is this?", `The arithmetic uses list prices we checked on ${CHECKED_ON}. The result is only as good as your token counts, and it assumes a new model writes about as many tokens as your current one. Treat it as a shortlist, then test the recommended model on 100 of your own requests before you switch.`],
  ["How do you decide a cheaper model is good enough?", "Each model gets a tier for each task type from published benchmark scores, and we only suggest models in the tier you asked for. A benchmark cannot see your prompts, so it can rule a model out but cannot prove it works for you."],
  ["Do you use AI to calculate the savings?", "No. AI only reads the description box and fills in the form. Every cost and recommendation comes from fixed rules, so the same input always gives the same answer."],
  ["What does Meterline get out of this?", "Meterline sells discounted API capacity, so teams with large bills may want to talk to it. Its 20% discount is shown separately and is never counted in your savings figure."],
] as const;

export default function Home() {
  const sample = buildReport(SAMPLE);
  const [chat, tags] = sample.lines;
  return (
    <div className="wrap">
      <div className="hero">
        <div>
          <h1>Find the waste in your LLM bill</h1>
          <p className="lead">Tell us what you run. See which cheaper models would do the job, which discounts you are missing, and what you would save.</p>
          <a className="btn" href="#start">Check my bill</a>
        </div>
        <div className="bill">
          <h2>Example: a support bot and a nightly tagging job</h2>
          <dl className="num">
            <div><dt>{getModel(SAMPLE.lines[0]!.modelId).name} for everything</dt><dd>{usd(sample.currentCost)}</dd></div>
            <div><dt>Chat on {getModel(chat!.targetModelId).name}</dt><dd>{usd(chat!.optimisedCost)}</dd></div>
            <div><dt>Tagging on {getModel(tags!.targetModelId).name}</dt><dd>{usd(tags!.optimisedCost)}</dd></div>
            <div className="total"><dt>Saved a month</dt><dd>{usd(sample.monthlySavings)}</dd></div>
          </dl>
          <p>Worked out by the same engine at list prices checked {CHECKED_ON}.</p>
        </div>
      </div>

      <section id="start"><Calculator /></section>

      <section className="stack">
        <h2>How we work it out</h2>
        <p className="muted">We apply changes in this order, and each one only gets credit for what the one before left on the bill.</p>
        <ol className="plain">
          <li><strong>Choose the model.</strong> The cheapest one rated high enough for your task.</li>
          <li><strong>Route easy requests.</strong> A set share goes to a smaller model, if you allow it.</li>
          <li><strong>Cache repeated input.</strong> Priced on the new model, not the one you are leaving.</li>
          <li><strong>Batch what can wait.</strong> Priced last, because it discounts whatever remains.</li>
        </ol>
      </section>

      <section className="faq">
        <h2>Questions</h2>
        {FAQ.map(([q, a]) => (
          <details key={q}><summary>{q}</summary><p>{a}</p></details>
        ))}
      </section>
    </div>
  );
}
