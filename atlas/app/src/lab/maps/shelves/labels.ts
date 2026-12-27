// Which words stand on the map. Pure: candidates in, placed labels out. A label keeps one of a few fixed sizes and is never
// scaled; more of them appear as rows grow tall enough, the important ones first, and none covers another.
import type { Size, View } from "./camera";
import type { Cell, Sheet } from "./flow";
import { TITLES } from "./levels";
import { CELL, COL, HEAD, type Block, type Plate } from "./plate";

export type Kind = "subject" | "top" | "branch" | "leaf";
export interface Label {
  key: string;
  kind: Kind;
  /** the subject, and the node when it is not the subject's own title */
  domain: string;
  cell: Cell | null;
  /** stage pixels, top left */
  x: number;
  y: number;
  /** room for the text */
  w: number;
  h: number;
  /** font size step, 0 the smallest */
  size: number;
}

const HEIGHT: Record<Kind, number> = { subject: 34, top: 15, branch: 14, leaf: 14 };

/** the title's size for a scale: whole sheet, one subject, near */
export const subjectSize = (k: number): number => (k < 6 ? 0 : k < 12 ? 1 : 2);
const SUBJECT_LINES = [30, 48, 62];
/** A subject's rule and title hang a fixed distance above its first entries, however near one is. */
export function headTop(b: Block, v: View): number {
  const tall = v.k < TWO_LINES ? 21 : [35, 57, 74][subjectSize(v.k)]!;
  return (b.y + HEAD - v.y) * v.k - tall;
}
/** below this a subject's title has no room for its count */
export const TWO_LINES = 3.3;

/** Everything that fits at this scale, subjects first, then top-level branches, branches, leaves. */
export function placeLabels(plate: Plate, sheets: ReadonlyMap<string, Sheet>, v: View, s: Size): Label[] {
  const out: Label[] = [];
  const { k } = v;
  const on = (x: number, y: number, w: number, h: number) => x < s.w && y < s.h && x + w > 0 && y + h > 0;
  const size = subjectSize(k);
  for (const b of plate.blocks) {
    const x = (b.x - v.x) * k;
    const y = headTop(b, v);
    const w = b.cols * COL * k - 8;
    if (on(x, y, w, SUBJECT_LINES[size]!)) out.push({ key: b.id, kind: "subject", domain: b.id, cell: null, x, y: y + 5, w, h: SUBJECT_LINES[size]!, size });
  }
  if (2 * k < HEIGHT.branch) return out;
  const leaves = k >= TITLES;
  for (const b of plate.blocks) {
    const sheet = sheets.get(b.id);
    if (!sheet || !on((b.x - v.x) * k, (b.y - v.y) * k, b.cols * COL * k, (b.rows + 12) * k)) continue;
    for (const c of sheet.cells) {
      if (!c.head && !leaves) continue;
      const kind: Kind = c.head === 2 ? "top" : c.head === 1 ? "branch" : "leaf";
      const box = c.h * k;
      if (box < HEIGHT[kind]) continue;
      const x = (c.x - v.x) * k;
      const y = (c.y - v.y) * k;
      const w = CELL * k;
      if (!on(x, y, w, box)) continue;
      const big = k >= 28 ? 2 : k >= 19 ? 1 : 0;
      // the words stand on their cards: bottom aligned, just above the marks
      const line = LINE[kind][big]!;
      const under = markHeight(k, c) + (big ? 3 : 1);
      out.push({ key: c.n.id, kind, domain: b.id, cell: c, x, y: y + Math.max(0, box - line - under), w, h: line, size: big });
    }
  }
  return out;
}
export const LINE: Record<Kind, number[]> = { subject: SUBJECT_LINES, top: [14, 19, 22], branch: [13, 17, 20], leaf: [12, 14, 19] };

/** Height of a card's mark. Far out it fills its row; as titles come in it sinks to a line under them. */
export function markHeight(k: number, c: Pick<Cell, "head" | "h">): number {
  const full = k * 0.62;
  if (k <= 9 && !c.head) return full;
  const near = Math.min(6, 1.4 + k * 0.11);
  if (c.head && 2 * k >= HEIGHT.branch) return Math.min(full, 3);
  if (k >= TITLES) return near;
  const t = (k - 9) / (TITLES - 9);
  return c.head ? full : full + (near - full) * t;
}
