"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { getModel, PROVIDERS, type ProviderId } from "@/lib/catalog/models";
import { TASKS } from "@/lib/catalog/tiers";
import { visitSource } from "@/lib/events";
import { MAX_DESCRIPTION, type IntakeLine } from "@/lib/intake/schema";
import { importUsage, MAX_CSV_BYTES } from "@/lib/usage-csv";
import { MAX_LINES, workloadSchema } from "@/lib/workload";
import { newItem, updateDraft, useDraft, type DraftItem } from "./draft-store";
import { LineEditor } from "./line-editor";
import { track } from "./track";

const EXAMPLE =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

async function post<T>(url: string, body: unknown, extra: Record<string, string> = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...extra }, body: JSON.stringify(body) });
  } catch {
    throw new Error("We could not reach the server. Check your connection and try again.");
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error ?? "Something went wrong on our side. Try again in a minute.");
  return data;
}
const message = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");

export function Calculator() {
  const draft = useDraft();
  const router = useRouter();
  const [busy, setBusy] = useState<"intake" | "report" | null>(null);
  const [intakeNote, setIntakeNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState<ReadonlySet<string>>(new Set());
  const review = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);

  function markStarted() {
    if (started.current) return;
    started.current = true;
    track(visitSource(location.search, document.referrer, location.hostname));
  }

  async function readDescription(event: React.FormEvent) {
    event.preventDefault();
    if (draft.description.trim().length < 10) {
      setIntakeNote({ ok: false, text: "Write at least a sentence about what you run." });
      return;
    }
    setBusy("intake");
    setIntakeNote(null);
    try {
      const { lines } = await post<{ lines: IntakeLine[] }>("/api/intake", { description: draft.description });
      updateDraft((d) => ({ ...d, items: lines.map((l) => newItem(TASKS[l.line.task], l.line, l.inferred)) }));
      setErrors(new Set());
      setIntakeNote({
        ok: true,
        text: `We found ${lines.length} ${lines.length === 1 ? "workload" : "workloads"}. Check the values marked "Our estimate" before you continue.`,
      });
    } catch (e) {
      setIntakeNote({ ok: false, text: message(e) });
    } finally {
      setBusy(null);
      review.current?.focus();
    }
  }

  async function readCsv(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    const result = file.size > MAX_CSV_BYTES
      ? { ok: false as const, error: "That file is over 5 MB. Export a shorter period and try again." }
      : importUsage(await file.text().catch(() => ""));
    // Lets the same file be picked again after it is fixed.
    input.value = "";
    if (result.ok) {
      const { lines, days, unknownModels, dropped } = result;
      updateDraft((d) => ({ ...d, items: lines.map((l) => newItem(getModel(l.line.modelId).name, l.line, l.inferred)) }));
      setErrors(new Set());
      setIntakeNote({
        ok: true,
        text: [
          `We read ${lines.length} ${lines.length === 1 ? "model" : "models"} from your file.`,
          days ? `It covers ${days} ${days === 1 ? "day" : "days"}, scaled to a 30-day month.` : "It has no dates, so we treated it as one month.",
          unknownModels.length > 0 && `Left out because we have no price for them: ${unknownModels.slice(0, 5).join(", ")}${unknownModels.length > 5 ? ` and ${unknownModels.length - 5} more` : ""}.`,
          dropped > 0 && `Only the ${MAX_LINES} busiest models are shown.`,
          'Set the task for each one, and check the values marked "Our estimate".',
        ].filter(Boolean).join(" "),
      });
    } else setIntakeNote({ ok: false, text: result.error });
    review.current?.focus();
  }

  async function createReport(event: React.FormEvent) {
    event.preventDefault();
    const parsed = workloadSchema.safeParse({ lines: draft.items.map((i) => i.line), excludedProviders: draft.excludedProviders });
    if (!parsed.success) {
      const paths = parsed.error.issues.map((i) => i.path);
      setErrors(new Set(paths.map((p) => `${String(p[1])}.${String(p[2])}`)));
      setFormError("Some values need fixing before we can work out the cost.");
      const first = paths[0];
      const item = draft.items[Number(first?.[1])];
      if (item) document.getElementById(`line-${item.key}-${String(first?.[2])}`)?.focus();
      return;
    }
    setErrors(new Set());
    setFormError("");
    setBusy("report");
    try {
      const { id } = await post<{ id: string }>("/api/reports", parsed.data, {
        "x-from-report": new URLSearchParams(location.search).get("from") ?? "",
      });
      router.push(`/r/${id}`);
    } catch (e) {
      setFormError(message(e));
      setBusy(null);
    }
  }

  const setItem = (key: string, item: DraftItem | null) =>
    updateDraft((d) => ({ ...d, items: d.items.flatMap((i) => (i.key !== key ? [i] : item ? [item] : [])) }));
  const toggleProvider = (p: ProviderId) =>
    updateDraft((d) => ({
      ...d,
      excludedProviders: d.excludedProviders.includes(p) ? d.excludedProviders.filter((x) => x !== p) : [...d.excludedProviders, p],
    }));

  return (
    <div onInput={markStarted} onClick={markStarted}>
      <form className="panel stack" onSubmit={readDescription}>
        <div className="field">
          <label htmlFor="description"><h2>Describe what you run</h2></label>
          <span className="hint" id="description-hint">
            Mention the model, rough volumes, and anything that runs overnight. Leave out names and secrets: this text goes to Google Gemini to be read.
          </span>
        </div>
        <textarea
          id="description"
          aria-describedby="description-hint"
          maxLength={MAX_DESCRIPTION}
          value={draft.description}
          placeholder={EXAMPLE}
          onChange={(e) => updateDraft((d) => ({ ...d, description: e.target.value }))}
        />
        <div className="row">
          <button className="btn" disabled={busy !== null}>{busy === "intake" ? "Reading..." : "Fill in the form for me"}</button>
          <button type="button" className="link" onClick={() => updateDraft((d) => ({ ...d, description: EXAMPLE }))}>Use the example</button>
        </div>
        <div className="field">
          <label htmlFor="usage-csv">Or import a usage CSV</label>
          <span className="hint" id="usage-csv-hint">
            Export usage data by model from the OpenAI or Anthropic console. The file is read in your browser and never uploaded.
          </span>
          <input id="usage-csv" type="file" accept=".csv,text/csv" aria-describedby="usage-csv-hint" disabled={busy !== null} onChange={readCsv} />
        </div>
      </form>

      <form onSubmit={createReport} noValidate style={{ marginTop: "2.5rem" }}>
        <h2 ref={review} tabIndex={-1}>Check the numbers</h2>
        <div role="status" style={{ marginTop: "0.75rem" }}>
          {intakeNote ? <p className={intakeNote.ok ? "" : "notice"}>{intakeNote.text}</p> : <p className="muted">Or skip the description and fill this in yourself. Rough figures are fine.</p>}
        </div>
        {draft.items.map((item, i) => (
          <LineEditor
            key={item.key}
            item={item}
            index={i}
            errors={new Set([...errors].filter((e) => e.startsWith(`${i}.`)).map((e) => e.slice(String(i).length + 1)))}
            onChange={(next) => setItem(item.key, next)}
            onRemove={draft.items.length > 1 ? () => { setErrors(new Set()); setItem(item.key, null); } : undefined}
          />
        ))}
        <div className="stack" style={{ marginTop: "1.25rem" }}>
          {draft.items.length < MAX_LINES && (
            <button type="button" className="btn quiet" onClick={() => updateDraft((d) => ({ ...d, items: [...d.items, newItem()] }))}>
              Add another workload
            </button>
          )}
          <details>
            <summary>Providers you cannot use</summary>
            <p className="muted small">Tick any that your security or data rules exclude. We will not recommend them.</p>
            <div className="grid" style={{ marginTop: "0.5rem" }}>
              {(Object.keys(PROVIDERS) as ProviderId[]).map((p) => (
                <label className="check" key={p}>
                  <input type="checkbox" checked={draft.excludedProviders.includes(p)} onChange={() => toggleProvider(p)} />
                  <span>{PROVIDERS[p].name}</span>
                </label>
              ))}
            </div>
          </details>
          {formError && <p className="error" role="alert">{formError}</p>}
          <button className="btn" disabled={busy !== null}>{busy === "report" ? "Working it out..." : "See my savings"}</button>
          <p className="muted small">No login. We store the numbers above, not your description, at a link only you have until you share it.</p>
        </div>
      </form>
    </div>
  );
}
