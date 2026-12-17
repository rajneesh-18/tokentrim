"use client";

import { MODELS, PROVIDERS, type ProviderId } from "@/lib/catalog/models";
import { QUALITIES, TASKS, type Quality, type TaskType } from "@/lib/catalog/tiers";
import type { InferableField } from "@/lib/intake/schema";
import { cachesByDefault } from "@/lib/workload";
import type { DraftItem, DraftLine } from "./draft-store";
import { track } from "./track";

interface Props {
  item: DraftItem;
  index: number;
  errors: ReadonlySet<string>;
  onChange: (item: DraftItem) => void;
  onRemove?: () => void;
}

const NUMBERS = [
  { name: "requestsPerMonth", label: "Requests per month", hint: "API calls, not conversations.", max: 1_000_000_000 },
  { name: "inputTokens", label: "Input tokens per request", hint: "Prompt, history, and context. 750 words is about 1,000 tokens.", max: 1_000_000 },
  { name: "outputTokens", label: "Output tokens per request", hint: "Include thinking tokens if your model uses them.", max: 200_000 },
  { name: "prefixPct", label: "Repeated input (%)", hint: "Share of input that is the same every time, like a system prompt.", max: 100 },
  { name: "deferrablePct", label: "Can wait 24 hours (%)", hint: "Share of requests nobody is waiting on.", max: 100 },
] as const;

const providers = Object.keys(PROVIDERS) as ProviderId[];

export function LineEditor({ item, index, errors, onChange, onRemove }: Props) {
  const { line, inferred } = item;
  const id = (name: string) => `line-${item.key}-${name}`;
  const set = (patch: Partial<DraftLine>, field?: InferableField) => {
    if (field && inferred.includes(field)) track({ name: "estimate_edited", field });
    onChange({ ...item, line: { ...line, ...patch }, inferred: inferred.filter((f) => f !== field) });
  };
  const label = (name: InferableField, text: string) => (
    <label htmlFor={id(name)}>
      {text}
      {inferred.includes(name) && <span className="tag">Our estimate</span>}
    </label>
  );

  return (
    <fieldset className="line stack">
      <legend className="hp">Workload {index + 1}</legend>
      <div className="row between">
        <h3>{item.label || `Workload ${index + 1}`}</h3>
        {onRemove && (
          <button type="button" className="link" onClick={onRemove} aria-label={`Remove workload ${index + 1}`}>Remove</button>
        )}
      </div>
      <div className="grid">
        <div className="field">
          {label("modelId", "Current model")}
          <select
            id={id("modelId")}
            value={line.modelId}
            onChange={(e) => set({ modelId: e.target.value, cachingInUse: cachesByDefault(e.target.value) }, "modelId")}
          >
            {providers.map((p) => (
              <optgroup key={p} label={PROVIDERS[p].name}>
                {MODELS.filter((m) => m.provider === p).map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="field">
          {label("task", "Task")}
          <select id={id("task")} value={line.task} onChange={(e) => set({ task: e.target.value as TaskType }, "task")}>
            {Object.entries(TASKS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className="field">
          {label("quality", "Quality you need")}
          <select
            id={id("quality")}
            value={line.quality}
            onChange={(e) => {
              const quality = e.target.value as Quality;
              set({ quality, allowRouting: quality !== "frontier" }, "quality");
            }}
          >
            {Object.entries(QUALITIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        {NUMBERS.map((n) => {
          const invalid = errors.has(n.name);
          return (
            <div className="field" key={n.name}>
              {label(n.name, n.label)}
              <input
                id={id(n.name)}
                type="number"
                inputMode="numeric"
                min={n.max === 100 ? 0 : 1}
                max={n.max}
                value={line[n.name] ?? ""}
                aria-invalid={invalid}
                aria-describedby={id(`${n.name}-hint`)}
                onChange={(e) => set({ [n.name]: e.target.value === "" ? null : Number(e.target.value) }, n.name)}
              />
              <span id={id(`${n.name}-hint`)} className={invalid ? "error" : "hint"}>
                {invalid ? `Enter a ${n.max === 100 ? "number from 0 to 100" : `whole number from 1 to ${n.max.toLocaleString("en-US")}`}.` : n.hint}
              </span>
            </div>
          );
        })}
      </div>
      <details>
        <summary>What you already do</summary>
        <label className="check">
          <input type="checkbox" checked={line.cachingInUse} onChange={(e) => set({ cachingInUse: e.target.checked })} />
          <span>Prompt caching already works for this traffic. We tick this for models that cache automatically.</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={line.batchInUse} onChange={(e) => set({ batchInUse: e.target.checked })} />
          <span>Requests that can wait already go through batch pricing.</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={line.allowRouting} onChange={(e) => set({ allowRouting: e.target.checked })} />
          <span>Easy requests may go to a smaller model. Off by default when quality must stay frontier.</span>
        </label>
      </details>
    </fieldset>
  );
}
