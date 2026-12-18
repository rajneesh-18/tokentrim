import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildReport } from "@/lib/engine/optimize";
import { sendReportEmail } from "@/lib/server/email";

const saved = {
  id: "kyPwtaycd67M",
  pricesCheckedOn: "2026-12-16",
  report: buildReport({
    lines: [
      {
        modelId: "gpt-4o", requestsPerMonth: 200_000, inputTokens: 2000, outputTokens: 350, task: "chat", quality: "good",
        prefixPct: 0, deferrablePct: 0, cachingInUse: false, batchInUse: false, allowRouting: true,
      },
    ],
    excludedProviders: [],
  }),
};
const send = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", send.mockReset());
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("EMAIL_FROM", "Tokentrim <reports@example.com>");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("report email", () => {
  it("links to the report in both the plain and the HTML version", async () => {
    send.mockResolvedValue(new Response("{}"));
    expect(await sendReportEmail("a@example.com", "report", saved)).toBe(true);
    const body = JSON.parse(String(send.mock.calls[0]?.[1]?.body));
    expect(body.to).toBe("a@example.com");
    expect(body.text).toContain(`/r/${saved.id}`);
    expect(body.html).toContain(`/r/${saved.id}"`);
  });

  it("does not call the provider when email is not set up", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect(await sendReportEmail("a@example.com", "report", saved)).toBe(false);
    expect(send).not.toHaveBeenCalled();
  });

  it("reports a refusal or a timeout as not sent, without logging the address", async () => {
    send.mockResolvedValueOnce(new Response("no", { status: 403 })).mockRejectedValueOnce(new Error("timeout for a@example.com"));
    expect(await sendReportEmail("a@example.com", "call", saved)).toBe(false);
    expect(await sendReportEmail("a@example.com", "call", saved)).toBe(false);
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("a@example.com");
  });
});
