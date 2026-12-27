// What a finished route left behind, read from the journal: for each stop, the last word on every card since it began. Pure.
import type { Grade, Log } from "../../kernel/journal";
import type { Stop } from "../../kernel/route";

export interface StopEnd {
  stop: Stop;
  /** one entry per card, in teaching order; null: not tried */
  marks: (Grade | null)[];
  had: number;
  partly: number;
  missed: number;
  untried: number;
  /** the first card that did not come back whole: where a repair starts */
  first: string | null;
}

/** `ids`: the cards of the stop, null when their file could not be read; then only `cards`, their number, is known. */
export function endOf(stop: Stop, since: number, log: Log, ids: readonly string[] | null, cards: number): StopEnd {
  const talks = log.talks.filter((t) => t.domain === stop.domain && t.node === stop.node && t.at >= since);
  const known = ids ?? [...new Set(talks.flatMap((t) => t.asked))];
  const last = (id: string): Grade | null => {
    const said = talks.filter((t) => t.asked.includes(id)).at(-1);
    const tried = log.tries[id];
    if (tried && tried.at >= since && tried.at >= (said?.at ?? 0)) return tried.g;
    return said ? (said.missed.includes(id) ? 1 : 3) : null;
  };
  const marks = known.map(last);
  const first = known.find((_, i) => marks[i] === 1) ?? known.find((_, i) => marks[i] === 2) ?? null;
  while (marks.length < cards) marks.push(null);
  const count = (g: Grade | null) => marks.filter((m) => m === g).length;
  return { stop, marks, had: count(3), partly: count(2), missed: count(1), untried: count(null), first };
}

/** The stop to repair first: most missed, then most half recalled. Null when nothing slipped. */
export function weakestOf(ends: readonly StopEnd[]): StopEnd | null {
  const slip = (e: StopEnd) => e.missed * 2 + e.partly;
  return ends.filter((e) => slip(e) > 0).reduce<StopEnd | null>((w, e) => (!w || slip(e) > slip(w) ? e : w), null);
}
/** A stop that mostly slipped opens nothing yet. One that was only read is taken at its word. */
export const holds = (e: StopEnd): boolean => e.missed + e.partly <= e.had;
