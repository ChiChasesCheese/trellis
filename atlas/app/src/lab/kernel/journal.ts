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
  /** marks handed over to Anki: the time of the mark that was sent */
  sent: Record<string, number>;
  read: Record<string, number>;
  marks: Record<string, { domain: string; node: string; label: string; at: number }>;
  talks: Talk[];
  recent: { domain: string; node: string; title: string; at: number }[];
  route: Route | null;
  prefs: Prefs;
}
export const EMPTY_LOG: Log = { v: 1, tries: {}, sent: {}, read: {}, marks: {}, talks: [], recent: [], route: null, prefs: { chars: true, open: false } };

const KEY = "trellis-lab-journal";
const UNDO = 20;
type Store = Pick<Storage, "getItem" | "setItem">;

export class Journal {
  private log: Log;
  private raw: string | null = null;
  private past: { back: (l: Log) => Partial<Log>; what: string }[] = [];
  private subs = new Set<() => void>();
  constructor(private store: Store | null = safeStorage()) {
    this.log = EMPTY_LOG;
    this.sync();
    // another tab wrote: show it here too
    if (store && typeof addEventListener === "function") addEventListener("storage", (e) => e.key === KEY && this.sync() && this.tell());
  }
  get = (): Log => this.log;
  subscribe = (f: () => void): (() => void) => {
    this.subs.add(f);
    return () => this.subs.delete(f);
  };
  /** `what` (a sentence) makes it undoable; without it the change is bookkeeping */
  set(change: (l: Log) => Partial<Log>, what?: string): void {
    this.sync(); // two tabs, one journal: every change is made on what is stored, not on what this tab last saw
    const patch = change(this.log);
    if (what) this.past = [...this.past.slice(1 - UNDO), { back: inverse(this.log, patch), what }];
    this.write({ ...this.log, ...patch });
  }
  /** Takes back the last undoable change and nothing done since. Returns what was undone, or null. */
  undo(): string | null {
    const last = this.past.pop();
    if (!last) return null;
    this.sync();
    this.write({ ...this.log, ...last.back(this.log) });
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

  /** true when the store held something newer */
  private sync(): boolean {
    try {
      const raw = this.store?.getItem(KEY) ?? null;
      if (raw === null || raw === this.raw) return false;
      this.raw = raw;
      this.log = parseLog(raw);
      return true;
    } catch {
      return false;
    }
  }
  private write(next: Log) {
    this.log = next;
    try {
      const raw = JSON.stringify(next);
      this.store?.setItem(KEY, raw);
      this.raw = raw;
    } catch {
      this.store = null; // full or refused: kept for this page only, and the stored copy is no longer the truth
    }
    this.tell();
  }
  private tell() {
    this.subs.forEach((f) => f());
  }
}

/** What puts `before` back, touching only what `patch` changed. */
function inverse(before: Log, patch: Partial<Log>): (l: Log) => Partial<Log> {
  const backs: ((l: Log) => Partial<Log>)[] = [];
  for (const k of ["tries", "read", "marks"] as const) {
    const [was, now] = [before[k] as Record<string, unknown>, patch[k] as Record<string, unknown> | undefined];
    if (!now) continue;
    const ids = [...new Set([...Object.keys(was), ...Object.keys(now)])].filter((id) => was[id] !== now[id]);
    backs.push((l) => {
      const to: Record<string, unknown> = { ...l[k] };
      for (const id of ids) id in was ? (to[id] = was[id]) : delete to[id];
      return { [k]: to };
    });
  }
  if (patch.talks) {
    const same = (a: Talk) => (b: Talk) => a.at === b.at && a.node === b.node && a.domain === b.domain;
    const added = patch.talks.filter((t) => !before.talks.some(same(t)));
    backs.push((l) => ({ talks: l.talks.filter((t) => !added.some(same(t))) }));
  }
  if ("route" in patch) backs.push(() => ({ route: before.route }));
  if (patch.prefs) backs.push(() => ({ prefs: before.prefs }));
  return (l) => backs.reduce<Partial<Log>>((out, f) => ({ ...out, ...f(l) }), {});
}

function safeStorage(): Store | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const records = <T>(x: unknown, ok: (v: Record<string, unknown>) => boolean): Record<string, T> =>
  Object.fromEntries(Object.entries(isObj(x) ? x : {}).filter(([, v]) => isObj(v) && ok(v))) as Record<string, T>;
const list = <T>(x: unknown, ok: (v: Record<string, unknown>) => boolean): T[] => (Array.isArray(x) ? x.filter((v) => isObj(v) && ok(v)) : []) as T[];
const times = (x: unknown) => Object.fromEntries(Object.entries(isObj(x) ? x : {}).filter(([, t]) => typeof t === "number")) as Record<string, number>;
const strings = (v: Record<string, unknown>, ...ks: string[]) => ks.every((k) => typeof v[k] === "string");

/** Whatever is stored, a journal comes out: a damaged entry is dropped, the rest is kept. */
export function parseLog(raw: string | null): Log {
  let v: unknown;
  try {
    v = JSON.parse(raw ?? "null");
  } catch {
    return EMPTY_LOG;
  }
  if (!isObj(v) || v.v !== 1) return EMPTY_LOG;
  const at = (x: Record<string, unknown>) => typeof x.at === "number";
  const prefs = isObj(v.prefs) ? v.prefs : {};
  const stops = isObj(v.route) && at(v.route) ? list<Route["stops"][number]>(v.route.stops, (s) => strings(s, "domain", "node", "title", "lang")) : [];
  return {
    v: 1,
    tries: records(v.tries, (x) => at(x) && [1, 2, 3].includes(x.g as number)),
    sent: times(v.sent),
    read: times(v.read),
    marks: records(v.marks, (x) => at(x) && strings(x, "domain", "node", "label")),
    talks: list(v.talks, (x) => at(x) && typeof x.ms === "number" && strings(x, "domain", "node") && Array.isArray(x.asked) && Array.isArray(x.missed)),
    recent: list(v.recent, (x) => at(x) && strings(x, "domain", "node", "title")),
    route: stops.length ? { at: (v.route as unknown as Route).at, stops } : null,
    prefs: { chars: prefs.chars !== false, open: prefs.open === true },
  };
}
