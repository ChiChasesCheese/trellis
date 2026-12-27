// Marks on their way to Anki. The journal knows what was marked and what has been handed over; the rest follows from it.
import type { Grade, Log } from "../kernel/journal";

export interface Mark {
  id: string;
  g: Grade;
  at: number;
}
/** where `trellis atlas-serve` answers: only a page from this machine may write into its Anki */
export const HOME = "http://127.0.0.1:4300/lab.html";
export const isHome = (host: string): boolean => host === "127.0.0.1" || host === "localhost";
/** the most one request may carry (trellis/marks.py) */
export const MOST = 500;

/** Marked here and not handed over yet, oldest first. Marking a card again makes it wait again. */
export const waiting = (log: Log): Mark[] =>
  Object.entries(log.tries)
    .filter(([id, t]) => log.sent[id] !== t.at)
    .map(([id, t]) => ({ id, g: t.g, at: t.at }))
    .sort((a, b) => a.at - b.at)
    .slice(0, MOST);

/** A link that carries the marks to the machine where Anki is. They sit behind the #, which no server ever sees. */
export const carry = (marks: Mark[]): string => `${HOME}#/sync/${encodeURIComponent(btoa(JSON.stringify(marks.map((m) => [m.id, m.g, m.at]))))}`;
export function carried(hash: string): Mark[] | null {
  const raw = /^#\/sync\/(.+)$/.exec(hash)?.[1];
  if (!raw) return null;
  try {
    const rows: unknown = JSON.parse(atob(decodeURIComponent(raw)));
    if (!Array.isArray(rows)) return [];
    return rows.slice(0, MOST).flatMap((r) =>
      Array.isArray(r) && typeof r[0] === "string" && r[0].length <= 200 && [1, 2, 3].includes(r[1]) && Number.isFinite(r[2]) ? [{ id: r[0], g: r[1] as Grade, at: r[2] as number }] : [],
    );
  } catch {
    return [];
  }
}
/** Marks from elsewhere join the journal; the later mark of a card wins. */
export const take = (marks: Mark[]) => (l: Log): Partial<Log> => ({
  tries: { ...l.tries, ...Object.fromEntries(marks.filter((m) => (l.tries[m.id]?.at ?? -1) < m.at).map((m) => [m.id, { g: m.g, at: m.at }])) },
});
export const handed = (marks: Mark[], done: (id: string) => boolean) => (l: Log): Partial<Log> => ({
  sent: { ...l.sent, ...Object.fromEntries(marks.filter((m) => done(m.id)).map((m) => [m.id, m.at])) },
});
