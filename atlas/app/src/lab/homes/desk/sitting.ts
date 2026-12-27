// The sitting under way: which route was begun and when. Kept in this browser so coming home between two leaves finds the
// same route, and forgotten after half a day, because a route is a plan for now and not a promise.
import type { Log } from "../../kernel/journal";
import { BUDGETS, keyOf, type Budget, type Leg } from "./planning";

const KEY = "trellis-lab-desk";
const FRESH = 12 * 3600_000;

export interface Desk {
  budget: Budget;
  begun: { at: number; legs: Leg[] } | null;
}
export const EMPTY_DESK: Desk = { budget: 40, begun: null };

export type Done = "explained" | "opened" | null;
/** What happened to a leaf since the route was begun. "Opened" claims no more than it knows. */
export function doneSince(log: Log, at: number, leg: { domain: string; node: string }): Done {
  const same = (x: { domain: string; node: string; at: number }) => keyOf(x) === keyOf(leg) && x.at >= at;
  return log.talks.some(same) ? "explained" : log.recent.some(same) ? "opened" : null;
}
export const upNext = (legs: Leg[], done: Done[]): number => done.slice(0, legs.length).findIndex((d) => d === null);

export function readDesk(raw: string | null, now: number): Desk {
  try {
    const v = JSON.parse(raw ?? "null") as Partial<Desk> | null;
    const budget = BUDGETS.find((b) => b === v?.budget) ?? EMPTY_DESK.budget;
    const begun = v?.begun && Array.isArray(v.begun.legs) && v.begun.legs.length && now - v.begun.at < FRESH ? v.begun : null;
    return { budget, begun };
  } catch {
    return EMPTY_DESK;
  }
}
export function loadDesk(): Desk {
  try {
    return readDesk(localStorage.getItem(KEY), Date.now());
  } catch {
    return EMPTY_DESK;
  }
}
export function saveDesk(d: Desk): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* private window: kept for this page */
  }
}
