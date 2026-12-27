// Where each subject lies. Computed from the index alone, so a subject's place is final before its own file has arrived.
import type { IndexDomain } from "../../../../contract";
import { AISLE, type Rect } from "./measure";
import type { Band } from "./sections";
import { layoutSubject, type SubjectLayout } from "./subject";

export interface Subject {
  id: string;
  /** the name before its explanation: "系统设计：从需求到……" -> "系统设计" */
  title: string;
  cards: number;
  studied: number;
  rect: Rect;
  layout: SubjectLayout | null;
}
export interface Table {
  subjects: Subject[];
  bounds: Rect;
}

export const shortTitle = (t: string): string => t.split(/[：:（(]/)[0]!.trim() || t;

/** Table area a subject will need, from its counts. The factors were fitted to the 27 subjects of this library, over
 * both tables, wide and tall; a subject they misjudge is given more room by `layTable`. */
export function areaOf(d: Pick<IndexDomain, "nodes" | "leaves" | "cards">, phone: boolean, slack = 1): number {
  const branches = Math.max(1, d.nodes - d.leaves);
  // on a desk a large subject is shown smaller, so its names take more of the table
  const [leaf, branch, card, grow, base] = phone ? [4.403, 13.71, 0.1792, 0.0008, 303.3] : [5.779, 24.84, 0.0194, 0.0051, 24.35];
  const need = (d.leaves * leaf + branches * branch + d.cards * card) * (1 + grow * Math.sqrt(d.leaves + branches)) + base;
  const mat = need * slack;
  const side = Math.sqrt(mat) + AISLE;
  return side * side;
}

/** Large subjects first, in classes that double in size, else in the library's own order: neighbours of like size make a
 * calm table, and a subject changes place only when it has doubled. */
export const orderOf = (domains: readonly Pick<IndexDomain, "nodes">[]): number[] => {
  const size = (i: number) => Math.floor(Math.log2(Math.max(1, domains[i]!.nodes)));
  return domains.map((_, i) => i).sort((a, b) => size(b) - size(a) || a - b);
};

const strain = (r: Rect, best: number): number => Math.log(r.w / r.d / best) ** 2;

/** An ordered treemap: cut the list near where its areas balance, cut the rectangle to match, go on, and keep the
 * arrangement whose pieces are closest to a comfortable shape. */
export function split(areas: readonly number[], r: Rect, shape = 1.25): Rect[] {
  const until = [0];
  for (const a of areas) until.push(until[until.length - 1]! + a);
  const go = (from: number, to: number, r: Rect): { cost: number; rects: Rect[] } => {
    if (to - from <= 1) return { cost: strain(r, shape) * (until[to]! - until[from]!), rects: to > from ? [r] : [] };
    const total = until[to]! - until[from]!;
    const cuts = Array.from({ length: to - from - 1 }, (_, k) => from + k + 1)
      .sort((a, b) => Math.abs(until[a]! - until[from]! - total / 2) - Math.abs(until[b]! - until[from]! - total / 2))
      .slice(0, to - from > 8 ? 1 : 3);
    let best: { cost: number; rects: Rect[] } | null = null;
    for (const cut of cuts)
      for (const wide of [true, false]) {
        const share = (until[cut]! - until[from]!) / total;
        const a = go(from, cut, wide ? { ...r, w: r.w * share } : { ...r, d: r.d * share });
        if (best && a.cost >= best.cost) continue;
        const b = go(cut, to, wide ? { ...r, x: r.x + r.w * share, w: r.w * (1 - share) } : { ...r, z: r.z + r.d * share, d: r.d * (1 - share) });
        if (!best || a.cost + b.cost < best.cost) best = { cost: a.cost + b.cost, rects: [...a.rects, ...b.rects] };
      }
    return best!;
  };
  return go(0, areas.length, r).rects;
}

/** `aspect`: width over depth of the whole table. `slack` widens single subjects that did not fit (see `layTable`). */
export function placeSubjects(domains: readonly IndexDomain[], aspect: number, slack: ReadonlyMap<string, number> = new Map()): Table {
  const areas = domains.map((d) => areaOf(d, aspect < 1, slack.get(d.id)));
  const total = areas.reduce((a, b) => a + b, 0) || 1;
  const w = Math.sqrt(total * aspect);
  const bounds: Rect = { x: 0, z: 0, w, d: total / w };
  const order = orderOf(domains);
  const rects: Rect[] = [];
  split(order.map((i) => areas[i]!), bounds, aspect < 1 ? 0.55 : 1.35).forEach((r, k) => (rects[order[k]!] = r));
  return {
    bounds,
    subjects: domains.map((d, i) => {
      const r = rects[i]!;
      return { id: d.id, title: shortTitle(d.title), cards: d.cards, studied: d.studied ?? 0, layout: null, rect: { x: r.x + AISLE / 2, z: r.z + AISLE / 2, w: r.w - AISLE, d: r.d - AISLE } };
    }),
  };
}

/** Puts the subjects read so far in their places. Only when one does not fit (a tree the guess did not foresee) does the
 * table make room, once and for all subjects. */
export function layTable(domains: readonly IndexDomain[], read: ReadonlyMap<string, Band[]>, aspect: number): Table {
  const slack = new Map<string, number>();
  for (let round = 0; ; round++) {
    const table = placeSubjects(domains, aspect, slack);
    let tight = false;
    for (const s of table.subjects) {
      const bands = read.get(s.id);
      if (!bands) continue;
      s.layout = layoutSubject(bands, s.rect, aspect < 1, s.title);
      const over = s.layout.used / s.rect.d;
      if (over > 1.0001) ((tight = true), slack.set(s.id, (slack.get(s.id) ?? 1) * Math.max(1.12, Math.min(2, over))));
    }
    if (!tight || round >= 14) return table;
  }
}
