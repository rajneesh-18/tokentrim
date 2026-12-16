import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Find the waste in your LLM bill";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#07362a", color: "#e6f2ec", padding: 72 }}>
        <div style={{ display: "flex", fontSize: 36 }}>{SITE_NAME}</div>
        <div style={{ display: "flex", fontSize: 112, color: "#d4f56a", lineHeight: 1.1 }}>Find the waste in your LLM bill</div>
        <div style={{ display: "flex", fontSize: 36, color: "#b5cfc4" }}>Free, no login.</div>
      </div>
    ),
    size,
  );
}
