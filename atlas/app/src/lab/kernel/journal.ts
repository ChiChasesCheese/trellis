// What the reader does here, kept in this browser only. It is not a second scheduler: Anki decides when to review. It
// remembers attempts (to offer a repair), places (to come back to) and explanations (to compare with the next one).

import type { Route } from "./route";

export type Grade = 1 | 2 | 3; // missed, partly, had it
export interface Talk {
  node: string;
  domain: string;
  at: number;
  ms: number;
  /** what the reader wrote, if they wrote */
  text?: string;
  /** cards they were asked, and those they stumbled on */
  asked: string[];
  missed: string[];
}
export interface Prefs {
  /** single-key shortcuts (WCAG 2.1.4: they can be turned off) */
  chars: boolean;
  /** answers open from the start, for a short visit */
  open: boolean;
}
export interface Log {
  v: 1;
  tries: Record<string, { g: Grade; at: number }>;
  read: Record<string, number>;
  marks: Record<string, { domain: string; node: string; label: string; at: number }>;
  talks: Talk[];
  recent: { domain: string; node: string; title: string; at: number }[];
  route: Route | null;
  prefs: Prefs;
}
export const EMPTY_LOG: Log = { v: 1, tries: {}, read: {}, marks: {}, talks: [], recent: [], route: null, prefs: { chars: true, open: false } };

const KEY = "trellis-lab-journal";
const UNDO = 20;

export class Journal {
  private log: Log;
  private past: { log: Log; what: string }[] = [];
  private subs = new Set<() => void>();
  constructor(private store: Pick<Storage, "getItem" | "setItem"> | null = safeStorage()) {
    this.log = load(this.store);
  }
  get = (): Log => this.log;
  subscribe = (f: () => void): (() => void) => {
    this.subs.add(f);
    return () => this.subs.delete(f);
  };
  /** `what` (a sentence) makes it undoable; without it the change is bookkeeping */
  set(change: (l: Log) => Partial<Log>, what?: string): void {
    if (what) this.past = [...this.past.slice(1 - UNDO), { log: this.log, what }];
    this.write({ ...this.log, ...change(this.log) });
  }
  /** returns what was undone, or null */
  undo(): string | null {
    const last = this.past.pop();
    if (!last) return null;
    // places seen since then are not part of the change being undone
    this.write({ ...last.log, read: this.log.read, recent: this.log.recent });
    return last.what;
  }
  grade = (card: string, g: Grade, what?: string) => this.set((l) => ({ tries: { ...l.tries, [card]: { g, at: Date.now() } } }), what);
  sawCard = (card: string) => this.log.read[card] || this.set((l) => ({ read: { ...l.read, [card]: Date.now() } }));
  visit = (domain: string, node: string, title: string) =>
    this.set((l) => ({ recent: [{ domain, node, title, at: Date.now() }, ...l.recent.filter((r) => r.domain !== domain || r.node !== node)].slice(0, 12) }));
  talk = (t: Talk, what?: string) => this.set((l) => ({ talks: [...l.talks, t] }), what);
  mark(card: string, at: { domain: string; node: string; label: string }, what?: string) {
    this.set((l) => {
      const { [card]: had, ...rest } = l.marks;
      return { marks: had ? rest : { ...l.marks, [card]: { ...at, at: Date.now() } } };
    }, what);
  }
  pref = <K extends keyof Prefs>(k: K, v: Prefs[K]) => this.set((l) => ({ prefs: { ...l.prefs, [k]: v } }));

  private write(next: Log) {
    this.log = next;
    try {
      this.store?.setItem(KEY, JSON.stringify(next));
    } catch {
      /* full or refused: kept for this page only */
    }
    this.subs.forEach((f) => f());
  }
}

function safeStorage() {
  try {
    return localStorage;
  } catch {
    return null;
  }
}
function load(store: Pick<Storage, "getItem"> | null): Log {
  try {
    const v = JSON.parse(store?.getItem(KEY) ?? "null") as Partial<Log> | null;
    return v?.v === 1 ? { ...EMPTY_LOG, ...v, prefs: { ...EMPTY_LOG.prefs, ...v.prefs } } : EMPTY_LOG;
  } catch {
    return EMPTY_LOG;
  }
}
