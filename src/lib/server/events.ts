import "server-only";
import type { ClientEvent } from "../events";
import type { Db } from "./db";

type ServerEvent =
  | { name: "intake_result"; result: "worked" | "invalid" | "unavailable" | "capped" }
  | { name: "report_created"; spend: string; savings: string; from?: string }
  | { name: "lead_submitted"; kind: string };

/** Counting must never break the request being counted, so failures are only logged. */
export async function track(db: Db, { name, ...props }: ClientEvent | ServerEvent): Promise<void> {
  try {
    await db.query("insert into events (name, props) values ($1, $2)", [name, JSON.stringify(props)]);
  } catch (error) {
    console.error("events: not recorded", error instanceof Error ? error.message : "unknown");
  }
}
