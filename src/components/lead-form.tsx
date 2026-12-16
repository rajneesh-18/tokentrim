"use client";

import { useId, useState } from "react";
import { SPEND_BANDS, type LeadKind } from "@/lib/leads";

interface Props {
  reportId: string;
  kind: LeadKind;
  button: string;
  done: string;
}

export function LeadForm({ reportId, kind, button, done }: Props) {
  const id = useId();
  const [state, setState] = useState<"idle" | "busy" | "sent" | "saved">("idle");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries([...new FormData(event.currentTarget)].filter(([, v]) => v !== ""));
    setState("busy");
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, reportId, kind }),
      });
      const data = (await res.json()) as { error?: string; emailed?: boolean };
      if (!res.ok) throw new Error(data.error);
      setState(data.emailed ? "sent" : "saved");
    } catch (e) {
      setError((e instanceof Error && e.message) || "We could not save that. Try again in a minute.");
      setState("idle");
    }
  }

  if (state === "sent" || state === "saved")
    return (
      <p role="status">
        <strong>{done}</strong>{" "}
        {state === "sent" ? "Check your inbox for the link to this report." : "We could not send the email just now, so bookmark this page to keep the report."}
      </p>
    );

  return (
    <form className="stack" onSubmit={submit}>
      <div className="field">
        <label htmlFor={`${id}-email`}>Work email</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" required maxLength={254} aria-describedby={error ? `${id}-error` : undefined} />
      </div>
      <details>
        <summary>Add details (optional)</summary>
        <div className="grid" style={{ paddingTop: "0.5rem" }}>
          <div className="field"><label htmlFor={`${id}-company`}>Company</label><input id={`${id}-company`} name="company" autoComplete="organization" maxLength={120} /></div>
          <div className="field"><label htmlFor={`${id}-role`}>Role</label><input id={`${id}-role`} name="role" autoComplete="organization-title" maxLength={120} /></div>
          <div className="field">
            <label htmlFor={`${id}-band`}>Monthly LLM spend</label>
            <select id={`${id}-band`} name="spendBand" defaultValue="">
              <option value="">Prefer not to say</option>
              {SPEND_BANDS.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
        </div>
      </details>
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {error && <p className="error" role="alert" id={`${id}-error`}>{error}</p>}
      <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Sending..." : button}</button>
    </form>
  );
}
