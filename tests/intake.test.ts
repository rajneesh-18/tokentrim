import { afterEach, describe, expect, it, vi } from "vitest";
import { llmConfig, runIntake, worstCaseCost, type LlmConfig } from "@/lib/intake/client";
import { numbersIn, parseIntake } from "@/lib/intake/schema";

const raw = {
  modelId: "gpt-4o", requestsPerMonth: 40_000, inputTokens: 5000, outputTokens: 350,
  task: "chat", quality: "good", prefixPct: 70, deferrablePct: 0, inferred: ["modelId"],
};
const reply = (line: object = {}) => JSON.stringify({ lines: [{ ...raw, ...line }] });
const text = "Support bot, 40k requests a month";
const config: LlmConfig = { apiKey: "k", baseUrl: "https://llm.test/v1", model: "m", inputPrice: 0.1, outputPrice: 0.5 };
const respond = (content: string, status = 200) =>
  vi.fn<typeof fetch>(async () => Response.json({ choices: [{ message: { content } }] }, { status }));

afterEach(() => vi.restoreAllMocks());

describe("validating model output", () => {
  it("accepts valid output and converts it to workload lines", () => {
    expect(parseIntake(reply(), text)?.[0]?.line).toMatchObject({ modelId: "gpt-4o", requestsPerMonth: 40_000, cachingInUse: true });
  });

  it.each([
    ["text that is not JSON", "Sure! Here are your lines:"],
    ["a model outside the catalog", reply({ modelId: "gpt-99" })],
    ["a negative volume", reply({ requestsPerMonth: -5 })],
    ["a percentage above 100", reply({ prefixPct: 140 })],
    ["a number sent as text", reply({ inputTokens: "5000" })],
    ["an unexpected field", reply({ monthlyCost: 12 })],
    ["no lines", JSON.stringify({ lines: [] })],
  ])("rejects %s", (_, output) => expect(parseIntake(output, text)).toBeNull());

  it("marks numbers the user never wrote as inferred, even when the model does not", () => {
    const inferred = parseIntake(reply({ inferred: [] }), text)?.[0]?.inferred;
    expect(inferred).toContain("inputTokens");
    expect(inferred).not.toContain("requestsPerMonth");
  });

  it("recognises a daily rate as the source of a monthly volume", () => {
    expect(parseIntake(reply({ requestsPerMonth: 60_000 }), "2,000 requests a day")?.[0]?.inferred).not.toContain("requestsPerMonth");
  });

  it("marks a chat volume as inferred when the user counted chats, even if another number matches", () => {
    const example = "40k chats a month, and a nightly job that tags 200k tickets";
    expect(parseIntake(reply({ requestsPerMonth: 200_000, inferred: [] }), example)?.[0]?.inferred).toContain("requestsPerMonth");
  });

  it("marks the model as inferred unless the user named that version", () => {
    const flagged = (words: string) => parseIntake(reply({ inferred: [] }), words)?.[0]?.inferred.includes("modelId");
    expect(flagged("a bot on GPT-4-class models")).toBe(true);
    expect(flagged("a bot on gpt 4o")).toBe(false);
  });

  it("marks a converted nightly volume as inferred", () => {
    const line = reply({ task: "classification", requestsPerMonth: 6_000_000, inferred: [] });
    expect(parseIntake(line, "a nightly job that tags 200k tickets")?.[0]?.inferred).toContain("requestsPerMonth");
  });

  it("reads the number formats people type", () => {
    expect(numbersIn("40k chats, 1.2m tokens, 200,000 tickets, 3 million calls")).toEqual([40_000, 1_200_000, 200_000, 3_000_000]);
  });
});

describe("calling the model", () => {
  it("returns lines on success", async () => {
    expect(await runIntake(config, text, respond(reply()))).toMatchObject({ ok: true });
  });

  it("falls back on invalid output, provider errors, and timeouts", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await runIntake(config, text, respond("{}"))).toEqual({ ok: false, reason: "invalid" });
    expect(await runIntake(config, text, respond("", 500))).toEqual({ ok: false, reason: "unavailable" });
    const timeout = vi.fn<typeof fetch>(async () => { throw new DOMException("late", "TimeoutError"); });
    expect(await runIntake(config, text, timeout)).toEqual({ ok: false, reason: "unavailable" });
  });

  it("uses the backup model once when out of quota, and never after other errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const withBackup = { ...config, backupModel: "backup" };
    const modelsTried = async (status: number) => {
      const fetcher = vi.fn<typeof fetch>(async () => new Response("", { status }));
      await runIntake(withBackup, text, fetcher);
      return fetcher.mock.calls.map(([, init]) => JSON.parse(String(init?.body)).model as string);
    };
    expect(await modelsTried(429)).toEqual([config.model, "backup"]);
    expect(await modelsTried(500)).toEqual([config.model]);
  });

  it("is off without a key, and has a small known worst-case cost", () => {
    expect(llmConfig({})).toBeNull();
    const cost = worstCaseCost(config, "x".repeat(1500));
    expect(cost).toBeGreaterThan(0.0015);
    expect(cost).toBeLessThan(0.005);
  });
});
