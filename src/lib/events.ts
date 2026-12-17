import { z } from "zod";
import { INFERABLE } from "./intake/schema.ts";

/** Events the browser may send. Everything else is recorded by the server. */
export const clientEventSchema = z.discriminatedUnion("name", [
  z.strictObject({
    name: z.literal("form_started"),
    source: z.enum(["shared_report", "referral", "direct"]),
    /** Host only, never the full address, which can hold private details. */
    host: z.string().regex(/^[a-z0-9.-]{1,100}$/).optional(),
  }),
  z.strictObject({ name: z.literal("estimate_edited"), field: z.enum(INFERABLE) }),
]);
export type ClientEvent = z.infer<typeof clientEventSchema>;

export const REPORT_ID = /^[\w-]{12}$/;

/** Groups a monthly amount, so events never hold an exact bill. */
export function band(usd: number): string {
  if (usd < 50) return "under_50";
  if (usd <= 1000) return "50_to_1k";
  if (usd <= 10_000) return "1k_to_10k";
  if (usd <= 50_000) return "10k_to_50k";
  return "over_50k";
}

export function visitSource(search: string, referrer: string, ownHost: string): Extract<ClientEvent, { name: "form_started" }> {
  if (REPORT_ID.test(new URLSearchParams(search).get("from") ?? "")) return { name: "form_started", source: "shared_report" };
  const host = URL.canParse(referrer) ? new URL(referrer).hostname : "";
  return host && host !== ownHost ? { name: "form_started", source: "referral", host } : { name: "form_started", source: "direct" };
}
