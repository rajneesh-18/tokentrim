import { describe, expect, it } from "vitest";
import { band, clientEventSchema, visitSource } from "@/lib/events";

describe("usage events", () => {
  it("separates shared reports, other sites, and direct visits", () => {
    expect(visitSource("?from=kyPwtaycd67M", "https://x.com/a", "app.test").source).toBe("shared_report");
    expect(visitSource("", "https://news.ycombinator.com/item?id=1", "app.test")).toEqual({
      name: "form_started", source: "referral", host: "news.ycombinator.com",
    });
    expect(visitSource("", "https://app.test/r/abc", "app.test").source).toBe("direct");
    expect(visitSource("?from=<script>", "", "app.test").source).toBe("direct");
  });

  it("refuses events that carry anything extra, such as an email", () => {
    expect(clientEventSchema.safeParse({ name: "estimate_edited", field: "inputTokens" }).success).toBe(true);
    expect(clientEventSchema.safeParse({ name: "estimate_edited", field: "inputTokens", email: "a@b.co" }).success).toBe(false);
    expect(clientEventSchema.safeParse({ name: "report_created" }).success).toBe(false);
  });

  it("stores bands that line up with the report's $50 and $1,000 thresholds", () => {
    expect([49.99, 50, 1000, 1000.01, 60_000].map(band)).toEqual(["under_50", "50_to_1k", "50_to_1k", "1k_to_10k", "over_50k"]);
  });
});
