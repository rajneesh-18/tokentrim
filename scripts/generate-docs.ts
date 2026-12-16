import { writeFileSync } from "node:fs";
import { pricingDoc, tiersDoc } from "./docs.ts";

writeFileSync("PRICING_SOURCES.md", pricingDoc());
writeFileSync("MODEL_TIERS.md", tiersDoc());
