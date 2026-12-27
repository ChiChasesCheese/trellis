// One pass through a leaf: which card comes after a mark, and how the pass went. Pure.
import type { Grade } from "../../kernel/journal";

export type Marks = Readonly<Record<string, Grade>>;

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
