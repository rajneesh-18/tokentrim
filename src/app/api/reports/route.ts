import { band, REPORT_ID } from "@/lib/events";
import { getDb } from "@/lib/server/db";
import { track } from "@/lib/server/events";
import { fail, readJson } from "@/lib/server/http";
import { allow, clientKey } from "@/lib/server/limits";
import { saveReport } from "@/lib/server/reports";
import { workloadSchema } from "@/lib/workload";

export async function POST(req: Request) {
  const body = workloadSchema.safeParse(await readJson(req));
  if (!body.success) return fail(400, "Some values are missing or out of range. Check the highlighted fields.");
  try {
    const db = await getDb();
    if (!(await allow(db, `report:${clientKey(req.headers)}`, 40, 3600)))
      return fail(429, "You have created 40 reports this hour. Try again in an hour.");
    const { id, report } = await saveReport(body.data);
    const from = req.headers.get("x-from-report") ?? "";
    await track(db, {
      name: "report_created",
      spend: band(report.currentCost),
      savings: band(report.monthlySavings),
      ...(REPORT_ID.test(from) && { from }),
    });
    return Response.json({ id }, { status: 201 });
  } catch (error) {
    console.error("reports: save failed", error instanceof Error ? error.message : "unknown");
    return fail(503, "We could not save the report. Your form is unchanged, so try again in a minute.");
  }
}
