import type { ClientEvent } from "@/lib/events";

/** Sends and forgets. The page never waits for this or shows its errors. */
export function track(event: ClientEvent): void {
  void fetch("/api/events", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  }).catch(() => {});
}
