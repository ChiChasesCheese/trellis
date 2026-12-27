// A rehearsal as a value: which question, whose turn, how long was spoken, where it stuck. Time comes in as an argument, so
// a rehearsal can be left (the map, another tab) and picked up without counting the pause.
import type { Talk } from "../../kernel/journal";

export type Phase = "ready" | "say" | "check" | "sum";
export interface Session {
  phase: Phase;
  plan: string[];
  card: string;
  /** spoken so far on this question, not counting the running stretch */
  spent: number;
  /** start of the running stretch; null while paused */
  since: number | null;
  /** spoken time of every question that was answered */
  laps: Readonly<Record<string, number>>;
  stuck: readonly string[];
  notes: Readonly<Record<string, string>>;
  /** the time of the record this rehearsal left in the journal, once it is finished */
  saved?: number;
}

export const ready = (card: string): Session => ({ phase: "ready", plan: [], card, spent: 0, since: null, laps: {}, stuck: [], notes: {} });

export const spoken = (s: Session, now: number): number => s.spent + (s.since === null ? 0 : Math.max(0, now - s.since));
export const total = (s: Session): number => Object.values(s.laps).reduce((a, b) => a + b, 0);

export const start = (s: Session, plan: string[], now: number): Session => ({ ...ready(plan[0]!), notes: s.notes, phase: "say", plan, since: now });
export const pause = (s: Session, now: number): Session => (s.since === null ? s : { ...s, spent: spoken(s, now), since: null });
export const resume = (s: Session, now: number): Session => (s.phase !== "say" || s.since !== null ? s : { ...s, since: now });

/** done speaking: the answer opens, the time stops */
export const check = (s: Session, now: number): Session => (s.phase !== "say" ? s : { ...s, phase: "check", laps: { ...s.laps, [s.card]: spoken(s, now) }, spent: 0, since: null });

/** another question, by the plan or by the reader's own hand; one already answered is heard afresh */
export function turn(s: Session, card: string, now: number): Session {
  if (s.phase === "ready" || s.phase === "sum") return { ...ready(card), notes: s.notes };
  const { [card]: _heard, ...laps } = s.laps;
  return { ...s, phase: "say", card, laps, stuck: s.stuck.filter((x) => x !== card), plan: s.plan.includes(card) ? s.plan : [...s.plan, card], spent: 0, since: now };
}

/** how it went; then the next question not answered yet, or the summary */
export function judge(s: Session, wasStuck: boolean, now: number): Session {
  const stuck = wasStuck ? [...s.stuck.filter((x) => x !== s.card), s.card] : s.stuck.filter((x) => x !== s.card);
  const i = s.plan.indexOf(s.card);
  const to = [...s.plan.slice(i + 1), ...s.plan.slice(0, i)].find((x) => !(x in s.laps));
  return to ? turn({ ...s, stuck }, to, now) : { ...s, stuck, phase: "sum", since: null };
}

export const end = (s: Session, now: number): Session => (Object.keys(s.laps).length ? { ...pause(s, now), phase: "sum" } : { ...s, phase: "ready", since: null, spent: 0 });

/** Finishing was undone: back at the last question, with everything that was said, the time stopped. */
export function reopen(s: Session): Session {
  const { saved: _gone, ...rest } = s;
  return s.phase === "sum" ? { ...rest, phase: s.card in s.laps ? "check" : "say", since: null } : s;
}

export const note = (s: Session, text: string): Session => ({ ...s, notes: { ...s.notes, [s.card]: text } });

export function toTalk(s: Session, at: { node: string; domain: string; now: number }, nameOf: (id: string) => string): Talk {
  const text = s.plan.filter((id) => id in s.laps && s.notes[id]?.trim()).map((id) => `${nameOf(id)}\n${s.notes[id]!.trim()}`).join("\n\n");
  return { node: at.node, domain: at.domain, at: at.now, ms: total(s), asked: s.plan.filter((id) => id in s.laps), missed: [...s.stuck], ...(text ? { text } : {}) };
}

/** A short round out of a long leaf: what stuck last time, then what was never tried or did not come back, in teaching order. */
export function shortPlan(ids: string[], size: number, last: readonly string[], weak: (id: string) => boolean): string[] {
  const rank = (id: string) => (last.includes(id) ? 0 : weak(id) ? 1 : 2);
  const chosen = new Set(ids.map((id, i) => ({ id, i })).sort((a, b) => rank(a.id) - rank(b.id) || a.i - b.i).slice(0, size).map((x) => x.id));
  return ids.filter((id) => chosen.has(id));
}

/** Got stuck, or it flowed: the colours of a mark, without the one between. A card on the table has no verdict yet. */
export const marksOf = (s: Session): Readonly<Record<string, 1 | 3>> =>
  s.phase === "ready" ? {} : Object.fromEntries(Object.keys(s.laps).filter((id) => s.phase !== "check" || id !== s.card).map((id) => [id, s.stuck.includes(id) ? 1 : 3]));
