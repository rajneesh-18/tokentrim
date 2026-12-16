import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHECKED_ON, MODELS, PROVIDERS, type ProviderId } from "@/lib/catalog/models";
import { SYSTEM_PROMPT } from "@/lib/intake/prompt";
import { pricingDoc, tiersDoc } from "../scripts/docs";

const read = (name: string) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");

describe("catalog and docs", () => {
  it("PRICING_SOURCES.md and MODEL_TIERS.md match the catalog", () => {
    expect(read("PRICING_SOURCES.md")).toBe(pricingDoc());
    expect(read("MODEL_TIERS.md")).toBe(tiersDoc());
  });

  it("PROMPTS.md contains the prompt that ships", () => {
    expect(read("PROMPTS.md")).toContain(SYSTEM_PROMPT);
  });

  it("every provider offers a flagship and a smallest model, and cached reads cost less than input", () => {
    for (const p of Object.keys(PROVIDERS) as ProviderId[]) {
      const positions = MODELS.filter((m) => m.provider === p).map((m) => m.position);
      expect(positions).toContain("flagship");
      expect(positions).toContain("smallest");
    }
    for (const m of MODELS) if (m.rates.cacheRead !== undefined) expect(m.rates.cacheRead).toBeLessThan(m.rates.input);
    expect(CHECKED_ON).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
