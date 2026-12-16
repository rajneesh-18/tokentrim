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
    `Sent by ${SITE_NAME} because this address was entered on the report page. If that was not you, ignore this email.`,
  ].join("\n");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ from, to, subject: `Your LLM cost report: ${usd(report.annualSavings)} a year`, text }),
    });
    if (!res.ok) console.error("email: provider returned", res.status);
    return res.ok;
  } catch {
    console.error("email: request failed");
    return false;
  }
}
