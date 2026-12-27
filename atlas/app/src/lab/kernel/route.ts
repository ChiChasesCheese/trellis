// The route under way: a few leaves chosen for one sitting. Home begins it, the shell shows it while reading, and the leaf
// after this one is the next stop, not the next in the book. Forgotten after half a day: it is a plan for now.
import type { TNode } from "../../tree";
import type { Log } from "./journal";
import type { World } from "./protocol";
import { around } from "./trail";

export interface Stop {
  domain: string;
  node: string;
  title: string;
  lang: string;
}
export interface Route {
  at: number;
  stops: Stop[];
}
const FRESH = 12 * 3600_000;

export interface Underway extends Route {
  /** where the reader is on it; -1: somewhere else */
  i: number;
  next: Stop | null;
  opened: boolean[];
}
export function underway(log: Log, here: { domain: string; node: string } | null, now = Date.now()): Underway | null {
  const r = log.route;
  if (!r?.stops.length || now - r.at > FRESH) return null;
  const same = (a: { domain: string; node: string }, b: { domain: string; node: string }) => a.domain === b.domain && a.node === b.node;
  const i = here ? r.stops.findIndex((s) => same(s, here)) : -1;
  const opened = r.stops.map((s) => log.recent.some((x) => same(x, s) && x.at >= r.at) || log.talks.some((x) => same(x, s) && x.at >= r.at));
  const next = i >= 0 ? (r.stops[i + 1] ?? null) : (r.stops.find((_, k) => !opened[k]) ?? null);
  return { ...r, i, next, opened };
}

/** Previous and next leaf from here. On a route, next is its next stop when that is in the same subject. */
export function turnOf(world: World, node: string, log: Log): { prev: TNode | null; next: TNode | null } {
  const { prev, next } = around(world.trail, node);
  const stop = underway(log, { domain: world.id, node });
  const to = stop && stop.i >= 0 && stop.next?.domain === world.id ? world.tree.byId.get(stop.next.node) : null;
  return { prev, next: to ?? next };
}
