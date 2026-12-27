// The sheet: where every subject lies. Computed from the index alone (counts, never progress), so a subject has its place
// before its tree has arrived and keeps it whatever is studied. One unit is one row of the map; every subject is set in
// the same columns and rows, like the index pages of an atlas.
import type { IndexDomain } from "../../../contract";
import { shortName } from "../../ui/names";

/** width of a column, gutter included, in row heights */
export const COL = 12;
/** width of a cell inside its column */
export const CELL = 11.1;
/** rows above a subject's first entry: its rule, title and count */
export const HEAD = 10;
/** rows left empty under a subject */
export const FOOT = 3.5;
/** rows for the name of a top-level branch; every column keeps as many free at its head */
export const TOP = 2.2;

export interface Block {
  id: string;
  /** units, from the top left of the sheet */
  x: number;
  y: number;
  cols: number;
  /** rows its entries may use */
  rows: number;
  /** rows they are meant to take: a neighbour may be taller, and a subject opened alone need not show that gap */
  used: number;
}
export interface Plate {
  w: number;
  h: number;
  blocks: Block[];
  byId: Map<string, Block>;
}
type Sized = Pick<IndexDomain, "id" | "title" | "nodes" | "leaves">;

/** The part of a subject's title that names it: "Kubernetes：从零到 2026 实践" is "Kubernetes" on a small sheet. */
export { shortName as shortTitle };

/** Width of a text in ems: a Chinese character is one, a Latin letter a little over half. */
export const emsOf = (s: string): number => [...s].reduce((w, c) => w + (c > "⺀" ? 1 : c === " " ? 0.27 : /[A-Z0-9]/.test(c) ? 0.68 : 0.55), 0);

/** Rows a subject needs in `cols` columns: a row a leaf, about 2.6 a branch with its white space, the name at the
 * head of every column, and what column ends waste. */
export const rowsFor = (d: Sized, cols: number): number => Math.ceil((d.leaves + (d.nodes - d.leaves) * 2.6) / cols + 1.5 + TOP);

/** title at 13 px where a column is about 40 px wide: the whole sheet on a laptop */
const minCols = (d: Sized): number => Math.max(2, Math.ceil((emsOf(shortName(d.title)) * 13 + 8) / 40));
/** a block may be this much wider or taller than it is the other way */
const FLAT = 3.4;
const TALL = 1.3;
/** The stage a subject is opened on, in pixels, its title and margins taken off. */
const stageOf = (aspect: number) => (aspect > 1 ? { w: 1392, h: 686 } : { w: 720, h: 900 });
/** Pixels a row gets when the subject fills such a stage. */
const rowHeight = (d: Sized, cols: number, s: { w: number; h: number }) => Math.min(s.w / (cols * COL), s.h / rowsFor(d, cols));
/** from here on every name in a subject can be read at once; a subject that stays under it must use the whole stage */
const ENOUGH = 16;

/** what gives way when the subjects do not go together: first room for whole names, then well-shaped places */
type Give = "nothing" | "names" | "shape";

/**
 * Slices the sheet: subjects stay in their order, every cut goes straight through, and among all such cuttings this finds
 * the lowest sheet of a given width. `best[i][j][w]` is the least height of subjects i..j-1 in at most w columns.
 */
function cut(ds: Sized[], width: number, aspect: number, give: Give): { h: number; blocks: Block[] } | null {
  const n = ds.length;
  const at = (i: number, j: number, w: number) => (i * (n + 1) + j) * (width + 1) + w;
  const best = new Float64Array((n + 1) * (n + 1) * (width + 1)).fill(Infinity);
  // how the best was made: 0 none, +k*(width+1)+w1 side by side, -k stacked, width+1 times nothing for a single block
  const how = new Int32Array(best.length);
  const stage = stageOf(aspect);
  for (let i = 0; i < n; i++) {
    const most = Math.max(...Array.from({ length: 40 }, (_, w) => rowHeight(ds[i]!, w + 1, stage)));
    const least = Math.min(ENOUGH, most * 0.95);
    const flatOf = (w: number) => (w * COL) / (HEAD + rowsFor(ds[i]!, w) + FOOT);
    const fits = (w: number) => (give === "shape" ? flatOf(w) <= FLAT * 2 && 1 / flatOf(w) <= TALL * 2 : flatOf(w) <= FLAT && 1 / flatOf(w) <= TALL && rowHeight(ds[i]!, w, stage) >= least);
    // a long name asks for more columns than a small subject can fill: it gets what there is, and is cut short
    let wide = 1;
    for (let w = 1; w <= 40; w++) if (fits(w)) wide = w;
    const need = give === "nothing" ? Math.min(minCols(ds[i]!), wide) : 1;
    for (let w = 1; w <= width; w++) {
      const h = HEAD + rowsFor(ds[i]!, w) + FOOT;
      const own = w >= need && fits(w) ? h : Infinity;
      const less = best[at(i, i + 1, w - 1)]!;
      best[at(i, i + 1, w)] = Math.min(own, less);
      how[at(i, i + 1, w)] = own <= less ? w : how[at(i, i + 1, w - 1)]!;
    }
  }
  for (let len = 2; len <= n; len++)
    for (let i = 0; i + len <= n; i++) {
      const j = i + len;
      for (let w = 1; w <= width; w++) {
        let b = Infinity;
        let m = 0;
        for (let k = i + 1; k < j; k++) {
          const stacked = best[at(i, k, w)]! + best[at(k, j, w)]!;
          if (stacked < b) (b = stacked), (m = -k);
          for (let w1 = 1; w1 < w; w1++) {
            const side = Math.max(best[at(i, k, w1)]!, best[at(k, j, w - w1)]!);
            if (side < b) (b = side), (m = k * (width + 1) + w1);
          }
        }
        best[at(i, j, w)] = b;
        how[at(i, j, w)] = m;
      }
    }
  const h = best[at(0, n, width)]!;
  if (!Number.isFinite(h)) return null;
  const blocks: Block[] = [];
  // `room` is the height the cut leaves: a block that is less high than its neighbour gets the spare rows
  const place = (i: number, j: number, w: number, x: number, y: number, room: number) => {
    const m = how[at(i, j, w)]!;
    if (j - i === 1) return void blocks.push({ id: ds[i]!.id, x: x * COL, y, cols: m, rows: room - HEAD - FOOT, used: rowsFor(ds[i]!, m) });
    if (m < 0) {
      const top = best[at(i, -m, w)]!;
      const spare = (room - top - best[at(-m, j, w)]!) * (top / best[at(i, j, w)]!);
      place(i, -m, w, x, y, top + spare);
      return place(-m, j, w, x, y + top + spare, room - top - spare);
    }
    const w1 = m % (width + 1);
    const k = (m - w1) / (width + 1);
    place(i, k, w1, x, y, room);
    place(k, j, w - w1, x + w1, y, room);
  };
  place(0, n, width, 0, 0, h);
  return { h, blocks };
}

/** The sheet for a stage about `aspect` times as wide as high: the width whose cutting shows largest on it. */
export function layPlate(ds: Sized[], aspect: number): Plate {
  const area = ds.reduce((s, d) => s + (rowsFor(d, 1) + HEAD + FOOT) * COL, 0);
  const guess = Math.max(2, Math.round(Math.sqrt(area * aspect) / COL));
  let pick: { scale: number; w: number; h: number; blocks: Block[] } | null = null;
  for (const give of ["nothing", "names", "shape"] as const) {
    for (let w = Math.max(2, guess - 3); w <= guess + 7; w++) {
      const c = cut(ds, w, aspect, give);
      if (!c) continue;
      const wide = w * COL - (COL - CELL);
      const scale = Math.min(aspect / wide, 1 / (c.h - FOOT));
      if (!pick || scale > pick.scale) pick = { scale, w: wide, h: c.h - FOOT, blocks: c.blocks };
    }
    if (pick) break;
  }
  const { w, h, blocks } = pick ?? stackAll(ds);
  return { w, h, blocks, byId: new Map(blocks.map((b) => [b.id, b])) };
}

/** Too few or too odd subjects for a cutting: one under the other. */
function stackAll(ds: Sized[]): { w: number; h: number; blocks: Block[] } {
  let y = 0;
  let w = 1;
  const blocks = ds.map((d) => {
    const cols = Math.max(minCols(d), Math.round(Math.sqrt(rowsFor(d, 1) / COL)));
    const b = { id: d.id, x: 0, y, cols, rows: rowsFor(d, cols), used: rowsFor(d, cols) };
    y += HEAD + b.rows + FOOT;
    w = Math.max(w, cols);
    return b;
  });
  return { w: w * COL - (COL - CELL), h: Math.max(1, y - FOOT), blocks };
}
