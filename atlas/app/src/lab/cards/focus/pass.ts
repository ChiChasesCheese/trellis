// One pass through a leaf: which card comes after a mark, and how the pass went. Pure.
import type { Grade, Log } from "../../kernel/journal";
import { marksSince } from "../../kernel/since";

export type Marks = Readonly<Record<string, Grade>>;

export interface Pass {
  /** the opening of the leaf this pass belongs to */
  since: number;
  /** marks an earlier round left in the journal, by their time: that record does not count again, a newer one does */
  spent: Readonly<Record<string, number>>;
  opened: Readonly<Record<string, true>>;
  /** the last card has been marked; whether the result still stands is asked of the journal */
  done: boolean;
}
export const freshPass = (since: number): Pass => ({ since, spent: {}, opened: {}, done: false });

export function marksOf(ids: string[], tries: Log["tries"], pass: Pick<Pass, "since" | "spent">): Marks {
  return Object.fromEntries(Object.entries(marksSince(ids, tries, pass.since)).filter(([id]) => pass.spent[id] !== tries[id]!.at));
}

/** Another round: `keep` stay marked and open, every other card is asked anew. */
export function nextRound(ids: string[], tries: Log["tries"], pass: Pass, keep: Marks): Pass {
  const spent = Object.fromEntries(ids.flatMap((id) => (tries[id] && !keep[id] ? [[id, tries[id].at]] : [])));
  return { since: pass.since, spent, opened: Object.fromEntries(Object.keys(keep).map((id) => [id, true as const])), done: false };
}

/** The next card without a mark in this pass, looking forward first, then from the top; null when every card has one. */
export function after(ids: string[], marks: Marks, id: string): string | null {
  const i = ids.indexOf(id);
  return [...ids.slice(i + 1), ...ids.slice(0, Math.max(0, i))].find((x) => !marks[x]) ?? null;
}

export function tally(ids: string[], marks: Marks): Record<Grade, string[]> {
  const out: Record<Grade, string[]> = { 1: [], 2: [], 3: [] };
  for (const id of ids) if (marks[id]) out[marks[id]].push(id);
  return out;
}

/** Start again with only the cards that did not come back: the rest keep their mark, so `after` steps over them. */
export function again(marks: Marks): Marks {
  return Object.fromEntries(Object.entries(marks).filter(([, g]) => g === 3));
}
