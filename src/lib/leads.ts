import { z } from "zod";

export const SPEND_BANDS = ["Under $1k", "$1k to $10k", "$10k to $50k", "Over $50k"] as const;
export const LEAD_KINDS = ["report", "call", "price_alert"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];

const optional = z.string().trim().max(120).optional();

export const leadSchema = z.strictObject({
  reportId: z.string().regex(/^[\w-]{12}$/),
  kind: z.enum(LEAD_KINDS),
  email: z.email().max(254).transform((e) => e.toLowerCase()),
  company: optional,
  role: optional,
  spendBand: z.enum(SPEND_BANDS).optional(),
  /** Honeypot. People never see this field, so only bots fill it in. */
  website: z.string().max(500).optional(),
});
