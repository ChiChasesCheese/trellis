import type { Log } from "../kernel/journal";
import { underway } from "../kernel/route";

/** A stop of the route under way, as a map marks it: its number, and whether it is behind, the next one or still ahead. */
export interface StopMark {
  n: number;
  state: "open" | "next" | "ahead";
}
export type StopMarks = ReadonlyMap<string, StopMark>;
export const stopKey = (domain: string, node: string): string => `${domain}/${node}`;
const NONE: StopMarks = new Map();

/** The stops of the route under way by place. A leaf that comes up twice keeps its first number. */
export function stopMarks(log: Log): StopMarks {
  const r = underway(log, null);
  if (!r) return NONE;
  const next = r.next ? r.stops.indexOf(r.next) : -1;
  const out = new Map<string, StopMark>();
  r.stops.forEach((s, i) => {
    const key = stopKey(s.domain, s.node);
    if (!out.has(key)) out.set(key, { n: i + 1, state: i === next ? "next" : r.opened[i] ? "open" : "ahead" });
  });
  return out;
}
/** What a mark says to someone who does not see it. */
export const stopWords = (m: StopMark, lang: "zh" | "en"): string =>
  lang === "en" ? `Stop ${m.n} of the route${m.state === "next" ? ", next" : m.state === "open" ? ", opened" : ""}` : `路线第 ${m.n} 站${m.state === "next" ? "，下一站" : m.state === "open" ? "，去过了" : ""}`;
