import { ImageResponse } from "next/og";
import { percent, usd } from "@/lib/format";
import { loadReport } from "@/lib/server/reports";
import { SITE_NAME } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "LLM savings report";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const saved = await loadReport((await params).id);
  const report = saved?.report;
  const efficient = report?.verdict === "efficient";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#07362a", color: "#e6f2ec", padding: 72 }}>
        <div style={{ display: "flex", fontSize: 36 }}>{SITE_NAME}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 44 }}>{!report ? "Find the waste in" : efficient ? "This LLM bill is" : "This team could save"}</div>
          <div style={{ display: "flex", fontSize: efficient || !report ? 120 : 168, color: "#d4f56a", lineHeight: 1.1 }}>
            {!report ? "your LLM bill" : efficient ? "already lean" : usd(report.annualSavings)}
          </div>
          {report && (
            <div style={{ display: "flex", fontSize: 44 }}>
              {efficient ? `${usd(report.currentCost)} a month` : `a year on LLMs, ${percent(report.monthlySavings, report.currentCost)} of the bill`}
            </div>
          )}
        </div>
        <div style={{ display: "flex", fontSize: 36, color: "#b5cfc4" }}>What would yours be? Check it free, no login.</div>
      </div>
    ),
    size,
  );
}
