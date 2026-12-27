// The sitting under way. Its one record is the journal's route, which the bar above the text reads too: put away in one
// place, it is gone in both. This page adds only what it can work out again, and keeps nothing but the time that was chosen.
import { ownCards } from "../../../cards";
import type { DomainDoc } from "../../../contract";
import { buildTree } from "../../../tree";
import type { Log } from "../../kernel/journal";
import { underway, type Route, type Stop } from "../../kernel/route";
import { BUDGETS, choicesFrom, keyOf, timeOf, type Budget, type Leg } from "./planning";
import type { Texts } from "./useTexts";

const KEY = "trellis-lab-desk";
const USUAL: Budget = 40;

export type Done = "explained" | "opened" | null;
/** What happened to a leaf since the route was begun. "Opened" claims no more than it knows. */
export function doneSince(log: Log, at: number, leg: { domain: string; node: string }): Done {
  const same = (x: { domain: string; node: string; at: number }) => keyOf(x) === keyOf(leg) && x.at >= at;
  return log.talks.some(same) ? "explained" : log.recent.some(same) ? "opened" : null;
}
export const upNext = (legs: Leg[], done: Done[]): number => done.slice(0, legs.length).findIndex((d) => d === null);

const whole = (s: Partial<Stop> | null): s is Stop => typeof s?.domain === "string" && typeof s.node === "string" && typeof s.title === "string";
export function routeOf(log: Log, now: number): Route | null {
  const r = underway(log, null, now);
  const stops = r?.stops.filter(whole) ?? [];
  return r && stops.length ? { at: r.at, stops } : null;
}

/** The stops as this page shows them. The reasons are the ones that held when the route was begun, so the journal is read as
 * it was then; a stop that can no longer be explained is shown without one. */
export function legsOf(route: Route, docs: DomainDoc[], log: Log, texts?: Texts): Leg[] {
  const then = <T extends { at: number }>(xs: T[]) => xs.filter((x) => x.at < route.at);
  const tries = Object.fromEntries(Object.entries(log.tries).filter(([, t]) => t.at < route.at));
  const { repair, forward } = choicesFrom(docs, { ...log, tries, recent: then(log.recent), talks: then(log.talks) }, texts);
  return route.stops.map((s, i) => {
    const mine = (x: Leg) => keyOf(x) === keyOf(s);
    // a route begins with its repair, if it has one
    return (i ? (forward.find(mine) ?? repair.find(mine)) : (repair.find(mine) ?? forward.find(mine))) ?? plainLeg(s, docs, texts);
  });
}
function plainLeg({ domain, node, title, lang }: Stop, docs: DomainDoc[], texts?: Texts): Leg {
  const doc = docs.find((d) => d.id === domain);
  const n = doc && buildTree(doc.nodes).byId.get(node);
  const cards = n ? ownCards(n) : 0;
  return { domain, node, title, lang, subject: doc?.title ?? domain, cards, kind: "forward", why: null, ...timeOf(texts, { domain, node }, cards) };
}

export function readBudget(raw: string | null): Budget {
  try {
    const v = JSON.parse(raw ?? "null") as { budget?: unknown } | null;
    return BUDGETS.find((b) => b === v?.budget) ?? USUAL;
  } catch {
    return USUAL;
  }
}
export function loadBudget(): Budget {
  try {
    return readBudget(localStorage.getItem(KEY));
  } catch {
    return USUAL;
  }
}
export function saveBudget(budget: Budget): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ budget }));
  } catch {
    /* private window: kept for this page */
  }
}
