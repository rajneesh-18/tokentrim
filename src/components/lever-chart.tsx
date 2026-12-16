import { LEVERS, type Lever, type Report } from "@/lib/engine/optimize";
import { usd } from "@/lib/format";

export const LEVER_NAMES: Record<Lever, string> = {
  downgrade: "Cheaper model",
  routing: "Routing",
  caching: "Prompt caching",
  batch: "Batch pricing",
};

/** Waterfall from current to optimised spend. Every bar is labelled, so no value depends on colour or hover. */
export function LeverChart({ report }: { report: Report }) {
  const total = report.currentCost;
  const before = (i: number) => LEVERS.slice(0, i).reduce((left, l) => left - report.levers[l], total);
  const rows = [
    { name: "You pay now", left: 0, value: total, label: usd(total), total: true },
    ...LEVERS.map((lever, i) => {
      const value = report.levers[lever];
      return { name: LEVER_NAMES[lever], left: before(i) - value, value, label: value > 0.005 ? `−${usd(value)}` : "$0", total: false };
    }),
    { name: "After changes", left: 0, value: report.optimisedCost, label: usd(report.optimisedCost), total: true },
  ];
  const pct = (n: number) => `${total > 0 ? Math.max(0, (n / total) * 100) : 0}%`;
  return (
    <figure>
      <ul className="chart" style={{ listStyle: "none" }}>
        {rows.map((r) => (
          <li className="bar-row" key={r.name} title={`${r.name}: ${r.label} a month`}>
            <span>{r.name}</span>
            <span className="bar-track" aria-hidden="true">
              {r.value > 0.005 && <span className={r.total ? "bar total" : "bar"} style={{ left: pct(r.left), width: pct(r.value) }} />}
            </span>
            <span className="num">{r.label}</span>
          </li>
        ))}
      </ul>
      <figcaption className="muted small" style={{ marginTop: "0.9rem" }}>
        Dollars a month, in the order we apply each change. Caching and batch are priced on the model we recommend, so nothing is counted twice.
      </figcaption>
    </figure>
  );
}
