import { leadSchema } from "@/lib/leads";
import { getDb } from "@/lib/server/db";
import { sendReportEmail } from "@/lib/server/email";
import { track } from "@/lib/server/events";
import { fail, readJson } from "@/lib/server/http";
import { allow, clientKey, hash } from "@/lib/server/limits";
import { loadReport } from "@/lib/server/reports";

export async function POST(req: Request) {
  const body = leadSchema.safeParse(await readJson(req, 4000));
  if (!body.success) return fail(400, "Enter a valid email address.");
  const lead = body.data;
  // Answer bots as if it worked, so they do not learn to skip the field.
  if (lead.website) return Response.json({ emailed: true }, { status: 201 });
  try {
    const db = await getDb();
    if (!(await allow(db, `lead:${clientKey(req.headers)}`, 8, 3600)))
      return fail(429, "Too many requests from your network. Try again in an hour.");
    // A second limit per address stops the form being used to flood someone's inbox.
    if (!(await allow(db, `email:${hash(lead.email)}`, 5, 86_400)))
      return fail(429, "We have already sent several emails to this address today.");
    const saved = await loadReport(lead.reportId);
    if (!saved) return fail(404, "We could not find that report.");
    await db.query(
      `insert into leads (report_id, kind, email, company, role, spend_band, monthly_savings)
       values ($1, $2, $3, $4, $5, $6, $7)
       on conflict (report_id, kind, email) do update set
         company = coalesce(excluded.company, leads.company),
         role = coalesce(excluded.role, leads.role),
         spend_band = coalesce(excluded.spend_band, leads.spend_band)`,
      [lead.reportId, lead.kind, lead.email, lead.company || null, lead.role || null, lead.spendBand ?? null, saved.report.monthlySavings],
    );
    await track(db, { name: "lead_submitted", kind: lead.kind });
    return Response.json({ emailed: await sendReportEmail(lead.email, lead.kind, saved) }, { status: 201 });
  } catch (error) {
    console.error("leads: save failed", error instanceof Error ? error.message : "unknown");
    return fail(503, "We could not save that. Try again in a minute.");
  }
}
