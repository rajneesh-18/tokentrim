import "server-only";
import type { LeadKind } from "../leads";
import { usd } from "../format";
import { SITE_NAME, SITE_URL } from "../site";
import type { SavedReport } from "./reports";

const INTRO: Record<LeadKind, string> = {
  report: "Here is the report you asked us to save.",
  call: "Thanks for asking for a call. Someone from Meterline will reply to this address. Here is your report in the meantime.",
  price_alert: "You are on the list. We will email you when a price change affects this workload. Here is the report we will compare against.",
};

const footer = `Sent by ${SITE_NAME} because this address was entered on the report page. If that was not you, ignore this email.`;

/** Plain tables and inline styles, because mail apps ignore most modern CSS. Holds no text typed by a visitor. */
function reportHtml(intro: string, { report, id }: SavedReport): string {
  const row = (label: string, value: string) =>
    `<tr><td style="padding:8px 0;color:#4d615a">${label}</td><td align="right" style="padding:8px 0"><strong>${value}</strong></td></tr>`;
  return `<!doctype html><html lang="en"><body style="margin:0;padding:24px;font:16px/1.5 Arial,sans-serif;color:#10231d;background:#fff">
<table role="presentation" width="100%" style="max-width:480px;margin:0 auto;border-collapse:collapse">
<tr><td colspan="2" style="padding-bottom:16px">${intro}</td></tr>
${row("You pay now", `${usd(report.currentCost)} a month`)}
${row("After the changes", `${usd(report.optimisedCost)} a month`)}
${row("Savings", `${usd(report.annualSavings)} a year`)}
<tr><td colspan="2" style="padding:20px 0"><a href="${SITE_URL}/r/${id}" style="display:inline-block;padding:12px 20px;background:#0a6148;color:#fff;text-decoration:none">Open your report</a></td></tr>
<tr><td colspan="2" style="font-size:13px;color:#4d615a">${footer}</td></tr>
</table></body></html>`;
}

/** Returns false when email is not configured or the provider refuses, so the page can say so. */
export async function sendReportEmail(to: string, kind: LeadKind, saved: SavedReport): Promise<boolean> {
  const { RESEND_API_KEY: key, EMAIL_FROM: from } = process.env;
  if (!key || !from) return false;
  const { report, id } = saved;
  const text = [
    INTRO[kind],
    "",
    `Current spend: ${usd(report.currentCost)} a month`,
    `After the changes: ${usd(report.optimisedCost)} a month`,
    `Savings: ${usd(report.monthlySavings)} a month, ${usd(report.annualSavings)} a year`,
    "",
    `${SITE_URL}/r/${id}`,
    "",
    footer,
  ].join("\n");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ from, to, subject: `Your LLM cost report: ${usd(report.annualSavings)} a year`, text, html: reportHtml(INTRO[kind], saved) }),
    });
    if (!res.ok) console.error("email: provider returned", res.status);
    return res.ok;
  } catch {
    console.error("email: request failed");
    return false;
  }
}
