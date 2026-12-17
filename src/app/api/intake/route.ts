import { z } from "zod";
import { llmConfig, runIntake, worstCaseCost } from "@/lib/intake/client";
import { MAX_DESCRIPTION } from "@/lib/intake/schema";
import { getDb, type Db } from "@/lib/server/db";
import { track } from "@/lib/server/events";
import { fail, readJson } from "@/lib/server/http";
import { allow, clientKey, dailyCap, reserveSpend } from "@/lib/server/limits";

export const maxDuration = 20;

const bodySchema = z.strictObject({ description: z.string().trim().min(10).max(MAX_DESCRIPTION) });
const MANUAL = "Fill in the form below instead; it gives the same report.";

export async function POST(req: Request) {
  const body = bodySchema.safeParse(await readJson(req));
  if (!body.success) return fail(400, `Describe your workload in 10 to ${MAX_DESCRIPTION} characters.`);
  const config = llmConfig();
  if (!config) return fail(503, `Reading descriptions is switched off right now. ${MANUAL}`);

  const { description } = body.data;
  let db: Db;
  try {
    db = await getDb();
    if (!(await allow(db, `intake:${clientKey(req.headers)}`, 10, 3600)))
      return fail(429, `You have used all 10 descriptions for this hour. ${MANUAL}`);
    if (!(await reserveSpend(db, worstCaseCost(config, description), dailyCap()))) {
      await track(db, { name: "intake_result", result: "capped" });
      return fail(503, `We have reached today's limit for reading descriptions. ${MANUAL}`);
    }
  } catch (error) {
    // Without the database we cannot enforce the cap, so we do not call the model.
    console.error("intake: limits unavailable", error instanceof Error ? error.message : "unknown");
    return fail(503, `We cannot read descriptions right now. ${MANUAL}`);
  }

  const result = await runIntake(config, description);
  await track(db, { name: "intake_result", result: result.ok ? "worked" : result.reason });
  if (result.ok) return Response.json({ lines: result.lines });
  return result.reason === "invalid"
    ? fail(422, `We could not turn that into workload lines. ${MANUAL}`)
    : fail(502, `The description reader did not respond. ${MANUAL}`);
}
