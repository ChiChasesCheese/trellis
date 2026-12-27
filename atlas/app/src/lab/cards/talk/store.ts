// A rehearsal that is under way outlives a reload: one entry per leaf in this tab's storage, gone when it is finished.
// What comes back is checked field by field, since storage can hold anything.
import type { Session } from "./session";

const PREFIX = "trellis-lab-talk:";
const record = (v: unknown): Record<string, unknown> => (typeof v === "object" && v !== null && !Array.isArray(v) ? { ...v } : {});
const texts = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const isTime = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;

/** Null when nothing usable is there. The time comes back stopped: nobody was speaking while the page was away. */
export function readSession(raw: string | null, ids: readonly string[]): Session | null {
  let v: Record<string, unknown>;
  try {
    v = record(JSON.parse(raw ?? "null"));
  } catch {
    return null;
  }
  const known = (id: string) => ids.includes(id);
  const plan = [...new Set(texts(v.plan).filter(known))];
  const card = v.card;
  if ((v.phase !== "say" && v.phase !== "check") || typeof card !== "string" || !plan.includes(card)) return null;
  const laps = Object.fromEntries(Object.entries(record(v.laps)).filter((x): x is [string, number] => known(x[0]) && isTime(x[1])));
  const notes = Object.fromEntries(Object.entries(record(v.notes)).filter((x): x is [string, string] => known(x[0]) && typeof x[1] === "string"));
  return { phase: v.phase === "check" && card in laps ? "check" : "say", plan, card, spent: isTime(v.spent) ? v.spent : 0, since: null, laps, stuck: texts(v.stuck).filter(known), notes };
}

export function loadSession(key: string, ids: readonly string[]): Session | null {
  try {
    return readSession(sessionStorage.getItem(PREFIX + key), ids);
  } catch {
    return null;
  }
}
export function saveSession(key: string, s: Session): void {
  try {
    if (s.phase === "say" || s.phase === "check") sessionStorage.setItem(PREFIX + key, JSON.stringify(s));
    else sessionStorage.removeItem(PREFIX + key);
  } catch {
    /* full or refused: kept for this page only */
  }
}
