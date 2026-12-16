"use client";

import { useState } from "react";

export function Share({ url, text }: { url: string; text: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied");
    } catch {
      setStatus(url);
    }
  }
  const tweet = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  return (
    <div className="row no-print">
      <button type="button" className="btn" onClick={copy}>Copy link</button>
      <a className="btn quiet" href={tweet} target="_blank" rel="noreferrer">Post on X</a>
      <span role="status" className="small">{status}</span>
    </div>
  );
}
