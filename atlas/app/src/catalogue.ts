import type { IndexDomain, SortKey } from "./contract";

const reach = (d: IndexDomain) => (d.cards ? (d.studied ?? 0) / d.cards : 0);
const weak = (d: IndexDomain) => d.weak_count ?? d.weak.length;
const ready = (d: IndexDomain) => d.ready_count ?? 0;

/** Lower sorts first. `order` keeps the export order. */
const KEYS: Record<SortKey, (d: IndexDomain, i: number) => number> = {
  studied: (d) => -(d.studied ?? 0),
  reach: (d) => -reach(d),
  cards: (d) => -d.cards,
  leaves: (d) => -d.leaves,
  hold: (d) => -(d.hold ?? -1),
  weak: (d) => -weak(d),
  ready: (d) => -ready(d),
  order: (_d, i) => i,
};

export function sortDomains(ds: IndexDomain[], key: SortKey): IndexDomain[] {
  const k = KEYS[key] ?? KEYS.order;
  return ds
    .map((d, i) => ({ d, i, v: k(d, i) }))
    .sort((a, b) => a.v - b.v || a.i - b.i)
    .map((x) => x.d);
}

export const weakCount = weak;
export const readyCount = ready;

/** "系统设计：从需求到……" -> "系统设计" */
export const shortTitle = (t: string): string => t.split(/[：:（(]/)[0] ?? t;
