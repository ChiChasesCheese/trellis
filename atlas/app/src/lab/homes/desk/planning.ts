// A route is one to five leaves for the time there is: something to repair, then something to go forward with. Pure: the same
// subjects, journal and minutes always give the same route. It never says what is due; Anki does that.
import { ownCards } from "../../../cards";
import type { DomainDoc } from "../../../contract";
import { buildTree, type Tree, type TNode } from "../../../tree";
import type { Log } from "../../kernel/journal";
import { trailOf } from "../../kernel/trail";
import { named } from "./opens";
import type { Texts } from "./useTexts";

export const BUDGETS = [20, 40, 60] as const;
export type Budget = (typeof BUDGETS)[number];

export type Why =
  | { k: "stumbled"; n: number }
  | { k: "weak"; hold: number; bearing: number; opens: string | null }
  | { k: "thin"; hold: number }
  | { k: "after"; title: string }
  | { k: "half"; seen: number; of: number }
  /** `bearing`: how many topics rest on it in all; `opens`: the name of one */
  | { k: "ready"; core: boolean; bearing: number; opens: string | null };

export interface Leg {
  domain: string;
  subject: string;
  lang: string;
  node: string;
  title: string;
  cards: number;
  kind: "repair" | "forward";
  /** null: a stop of a route under way whose reason no longer holds */
  why: Why | null;
  minutes: number;
  /** the minutes were read off its text, the way the chapter does it; false: guessed from the number of cards */
  measured: boolean;
}
export interface Choices {
  repair: Leg[];
  forward: Leg[];
}

/** short leaves fill an hour with many stops; beyond this it is a list, not a route */
const MOST = 8;
/** below this a leaf counts as thinly kept when nothing is really weak */
const THIN = 0.9;
/** how many leaves after the last one read are offered before the core ones that are ready */
const AHEAD = 2;

/** The chapter's own number once the text is in; before that a guess from the number of cards (1.8 min each, the mean of
 * `minutesOf` over all 15,186 cards). */
export function timeOf(texts: Texts | undefined, leaf: { domain: string; node: string }, cards: number): Pick<Leg, "minutes" | "measured"> {
  const text = texts?.get(keyOf(leaf));
  return text ? { minutes: text.minutes, measured: true } : { minutes: Math.max(2, Math.round(cards * 1.8)), measured: false };
}

export const keyOf = (x: { domain: string; node: string }): string => `${x.domain}/${x.node}`;

export function choicesFrom(docs: DomainDoc[], log: Log, texts?: Texts): Choices {
  const met = new Set([...log.recent, ...log.talks].map(keyOf));
  const lists = docs.map((doc) => {
    const tree = buildTree(doc.nodes);
    const leg = (kind: Leg["kind"], n: TNode, why: Why): Leg => ({ domain: doc.id, subject: doc.title, lang: doc.lang, node: n.id, title: n.title, cards: ownCards(n), kind, why, ...timeOf(texts, { domain: doc.id, node: n.id }, ownCards(n)) });
    return { ...repairsOf(doc, tree, log, leg), ...forwardOf(doc, tree, log, met, leg) };
  });
  const flat = (of: (l: (typeof lists)[number]) => Leg[]) => lists.flatMap(of);
  // what the reader stumbled on here outranks what the snapshot infers; within a kind, the subject read last comes first
  const repair = once([...flat((l) => l.stumbled), ...flat((l) => l.weak), ...flat((l) => l.thin)]);
  const mending = new Set(repair.filter((r) => r.why?.k !== "thin").map(keyOf));
  return { repair, forward: once([...flat((l) => l.after), ...flat((l) => l.ready), ...flat((l) => l.half)]).filter((f) => !mending.has(keyOf(f))) };
}

type Make = (kind: Leg["kind"], n: TNode, why: Why) => Leg;

function repairsOf(doc: DomainDoc, tree: Tree, log: Log, leg: Make) {
  const nodes = trailOf(tree);
  const stumbled = nodes
    .map((n) => ({ n, ...stumbles(log, doc.id, n) }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.at - a.at)
    .map(({ n, count }) => leg("repair", n, { k: "stumbled", n: count }));
  const weak = (doc.next?.weak ?? []).flatMap((w) => {
    const n = tree.byId.get(w.id);
    return n && ownCards(n) ? [leg("repair", n, { k: "weak", hold: w.hold ?? 0, bearing: w.bearing, opens: named(tree, n) })] : [];
  });
  const thin = nodes
    .filter((n) => n.hold !== null && n.hold < THIN && !n.kids.length)
    .sort((a, b) => a.hold! - b.hold!)
    .map((n) => leg("repair", n, { k: "thin", hold: n.hold! }));
  return { stumbled, weak, thin };
}

/** Cards missed or partly recalled here, since the last time the leaf was explained without a slip. */
function stumbles(log: Log, domain: string, n: TNode): { count: number; at: number } {
  const talk = log.talks.filter((t) => t.domain === domain && t.node === n.id).at(-1);
  const tries = (n.seen ?? []).map((id) => log.tries[id]).filter((t) => t !== undefined && t.g < 3 && t.at > (talk?.at ?? 0));
  const missed = talk?.missed.length ?? 0;
  return { count: Math.max(missed, tries.length), at: Math.max(missed ? talk!.at : 0, ...tries.map((t) => t!.at)) };
}

function forwardOf(doc: DomainDoc, tree: Tree, log: Log, met: Set<string>, leg: Make) {
  const trail = trailOf(tree);
  const fresh = (n: TNode) => !met.has(keyOf({ domain: doc.id, node: n.id })) && !n.flags.includes("sealed") && (n.studied ?? 0) < n.cards;
  const last = trail.findIndex((n) => n.id === log.recent.find((r) => r.domain === doc.id)?.node);
  const after = last < 0 ? [] : trail.slice(last + 1).filter(fresh).slice(0, AHEAD).map((n, i, on) => leg("forward", n, { k: "after", title: (on[i - 1] ?? trail[last]!).title }));
  const listed = new Map((doc.next?.ready ?? []).map((r, i) => [r.id, i]));
  const rank = (n: TNode) => listed.get(n.id) ?? (n.core ? 1e4 : 2e4);
  const ready = trail
    .filter((n) => fresh(n) && !n.kids.length && (listed.has(n.id) || n.ready))
    .sort((a, b) => rank(a) - rank(b))
    .map((n) => leg("forward", n, { k: "ready", core: n.core, bearing: n.bearing ?? n.required_by?.length ?? 0, opens: named(tree, n) }));
  const half = trail.filter((n) => fresh(n) && !n.kids.length && (n.studied ?? 0) > 0).map((n) => leg("forward", n, { k: "half", seen: n.studied!, of: n.cards }));
  return { after, ready, half };
}

const once = (legs: Leg[]): Leg[] => {
  const seen = new Set<string>();
  return legs.filter((l) => !seen.has(keyOf(l)) && seen.add(keyOf(l)));
};

export const total = (legs: Leg[]): number => legs.reduce((s, l) => s + l.minutes, 0);
/** a plan may run over by a tenth: the minutes are estimates */
const room = (budget: number, legs: Leg[]) => budget * 1.1 - total(legs);

export function propose(c: Choices, budget: Budget): Leg[] {
  const legs: Leg[] = [];
  // a short sitting is spent on a repair only when there is something to repair; "a little thin" waits for a longer one
  const repair = c.repair.find((l) => l.minutes <= budget * 0.6 && (l.why?.k !== "thin" || budget > 20));
  if (repair) legs.push(repair);
  for (const l of c.forward) {
    if (legs.length === MOST) break;
    if (!has(legs, l) && l.minutes <= room(budget, legs)) legs.push(l);
  }
  // nothing fits: the shortest there is, honestly labelled with its own minutes
  if (!legs.length) legs.push(...[...c.forward, ...c.repair].sort((a, b) => a.minutes - b.minutes).slice(0, 1));
  return legs;
}
const has = (legs: Leg[], l: Leg) => legs.some((x) => keyOf(x) === keyOf(l));

/** Another leaf in place `i`, of the same kind when there is one, that fits the time and was not turned down before. */
export function swap(c: Choices, legs: Leg[], i: number, budget: Budget, refused: ReadonlySet<string>): Leg[] | null {
  const old = legs[i];
  if (!old) return null;
  const rest = legs.filter((_, j) => j !== i);
  const fits = (l: Leg) => !has(legs, l) && !refused.has(keyOf(l)) && l.minutes <= Math.max(room(budget, rest), old.minutes);
  const to = (old.kind === "repair" ? [...c.repair, ...c.forward] : c.forward).find(fits);
  return to ? legs.map((l, j) => (j === i ? to : l)) : null;
}
