import { clientEventSchema } from "@/lib/events";
import { getDb } from "@/lib/server/db";
import { track } from "@/lib/server/events";
import { fail, readJson } from "@/lib/server/http";
import { allow, clientKey } from "@/lib/server/limits";

export async function POST(req: Request) {
  const event = clientEventSchema.safeParse(await readJson(req, 500));
  if (!event.success) return fail(400, "Unknown event.");
  try {
    const db = await getDb();
    if (await allow(db, `event:${clientKey(req.headers)}`, 100, 3600)) await track(db, event.data);
  } catch (error) {
    console.error("events: unavailable", error instanceof Error ? error.message : "unknown");
  }
  return new Response(null, { status: 204 });
}
