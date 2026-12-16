import { useSyncExternalStore } from "react";
import type { ProviderId } from "@/lib/catalog/models";
import type { InferableField } from "@/lib/intake/schema";
import { defaultLine, type WorkloadLine } from "@/lib/workload";

type NumberField = "requestsPerMonth" | "inputTokens" | "outputTokens" | "prefixPct" | "deferrablePct";
/** Number fields can be blank while someone is typing. */
export type DraftLine = Omit<WorkloadLine, NumberField> & Record<NumberField, number | null>;

export interface DraftItem {
  key: string;
  label: string;
  line: DraftLine;
  inferred: InferableField[];
}
export interface Draft {
  description: string;
  items: DraftItem[];
  excludedProviders: ProviderId[];
}

const KEY = "tokentrim:draft:v1";
export const newItem = (label = "", line: DraftLine = defaultLine(), inferred: InferableField[] = []): DraftItem => ({
  key: crypto.randomUUID(),
  label,
  line,
  inferred,
});

const initial: Draft = {
  description: "",
  items: [{ key: "first", label: "", line: defaultLine(), inferred: [] }],
  excludedProviders: [],
};

let current: Draft | null = null;
const listeners = new Set<() => void>();

function read(): Draft {
  if (current) return current;
  current = initial;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Draft | null;
    if (saved && Array.isArray(saved.items) && saved.items.length > 0 && saved.items.every((i) => i?.line && Array.isArray(i.inferred)))
      current = { ...initial, ...saved };
  } catch {
    // Storage can be blocked or corrupt. The form still works without it.
  }
  return current;
}

export function updateDraft(change: (draft: Draft) => Draft): void {
  current = change(read());
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // See above.
  }
  listeners.forEach((l) => l());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useDraft = (): Draft => useSyncExternalStore(subscribe, read, () => initial);
