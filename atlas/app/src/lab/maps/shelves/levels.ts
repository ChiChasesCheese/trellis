// The stops of the + and - keys. The wheel knows none: it rests wherever the hand stops.
import { fitBox, reveal, toScreen, toSheet, zoomAt, type Inset, type Size, type View } from "./camera";
import { extentOf, type Cell, type Sheet } from "./flow";
import { CELL, COL, FOOT, HEAD, type Block, type Plate } from "./plate";

/** pixels a row takes when a leaf's title can stand above its cards */
export const TITLES = 14.8;
/** a leaf and its neighbours, with room for the opened leaf */
export const LEAF = 36;
/** small subjects do not grow past this */
export const ROOMY = 27;
export const READ = 24;
/** the least at which branches of the first two levels carry their names: no subject rests under it */
export const NAMES = 7;
export const PAD: Inset = { l: 24, t: 20, r: 24, b: 20 };

export type Level = "all" | "subject" | "titles" | "leaf";
export interface Stop {
  level: Level;
  k: number;
}

export const viewAll = (p: Plate, s: Size): View => fitBox({ x: 0, y: 0, w: p.w, h: p.h }, s, PAD, ROOMY);
/** A subject whole. Its title takes a fixed height in pixels, so the entries get all the rest. */
export function viewSubject(b: Block, s: Size): View {
  const v = fitBox({ x: b.x, y: b.y + HEAD, w: b.cols * COL - (COL - CELL), h: b.used }, s, { ...PAD, t: PAD.t + 74 }, ROOMY);
  // too much for this window: its beginning, with names, rather than all of it without
  return v.k >= NAMES ? v : { k: NAMES, x: b.x - PAD.l / NAMES, y: b.y + HEAD - (PAD.t + 74) / NAMES };
}

/** The zoom stops where `b` is the subject in view, widest first; stops closer than a fifth fall together. */
export function stopsFor(p: Plate, b: Block | null, s: Size): Stop[] {
  const all: Stop = { level: "all", k: viewAll(p, s).k };
  if (!b) return [all];
  const out: Stop[] = [all];
  const add = (x: Stop) => void (x.k > out.at(-1)!.k * 1.2 && out.push(x));
  add({ level: "subject", k: viewSubject(b, s).k });
  add({ level: "titles", k: READ });
  add({ level: "leaf", k: LEAF });
  return out;
}

/** One step in or out from a scale that may lie between two stops. */
export const nextStop = (stops: Stop[], k: number, dir: 1 | -1): Stop | null =>
  dir === 1 ? (stops.find((s) => s.k > k * 1.05) ?? null) : (stops.filter((s) => s.k < k / 1.05).at(-1) ?? null);

/** How tall the opened leaf may be: it needs the lower part of the stage, so its cell stands in the upper third. */
export const leafTop = (s: Size): number => Math.max(PAD.t + LEAF, Math.min(s.h * 0.16, 150));

/** pixels the opened leaf hangs down for: what it is about, and its cards by name, as far as half the stage */
export const foldRoom = (cards: number, s: Size): number => Math.min(190 + cards * 30, Math.round(s.h * 0.55));
/** The opened leaf is at least this wide, however small its column. */
export const FOLD = 340;

/** A chosen leaf, with room for what hangs from it: the picture moves no more than that takes, and grows only when the leaf's name
 * could not be read. */
export function showLeaf(from: View, c: Cell, s: Size, opened: boolean): View {
  const at = toScreen(from, c.x + CELL / 2, c.y);
  const inside = (v: number, most: number) => Math.min(most, Math.max(0, v));
  const v = opened && from.k < TITLES ? zoomAt(from, READ, inside(at.x, s.w), inside(at.y, s.h)) : from;
  const room = opened ? foldRoom(c.cards, s) / v.k : 0;
  return reveal(v, { x: c.x, y: c.y, w: Math.max(CELL, opened ? (FOLD + 8) / v.k : 0), h: c.h + room }, s, opened ? PAD : { ...PAD, t: 56, b: 56 });
}

/** Which subject the path names after the hands have moved the picture: the one in the middle of the stage once it is close enough,
 * none when nearly all of the plate is in view. The borders are wide, so it does not flicker on them. */
export function follow(p: Plate, v: View, s: Size, now: string | null): string | null {
  const all = viewAll(p, s).k;
  const mid = toSheet(v, s.w / 2, s.h / 2);
  const cur = now ? p.byId.get(now) : undefined;
  if (cur) {
    if (v.k < all * 1.25) return null;
    const off = Math.max(cur.x - mid.x, mid.x - (cur.x + cur.cols * COL), cur.y - mid.y, mid.y - (cur.y + HEAD + cur.rows + FOOT)) * v.k;
    if (off < 80) return now;
  }
  const b = blockAt(p, mid.x, mid.y);
  return b && v.k > Math.max(all * 1.5, viewSubject(b, s).k * 0.7) ? b.id : now;
}

export function viewLeaf(c: Cell, s: Size, k = LEAF): View {
  return { k, x: c.x - (s.w - CELL * k) / 2 / k, y: c.y - leafTop(s) / k };
}
/** A branch: all of it when its titles are legible that way, otherwise its head at the top left. */
export function viewBranch(sheet: Sheet, id: string, s: Size): View | null {
  const b = extentOf(sheet, id);
  if (!b) return null;
  const v = fitBox(b, s, { l: 64, t: 56, r: 64, b: 56 }, LEAF - 6);
  if (v.k >= TITLES) return v;
  const c = sheet.byId.get(id)!;
  return { k: READ, x: c.x - Math.max(64, (s.w - COL * READ * 3) / 2) / READ, y: c.y - 56 / READ };
}

/** The subject under a point of the sheet, or the one nearest to it. */
export function blockAt(p: Plate, x: number, y: number, near = false): Block | null {
  let best: Block | null = null;
  let d = near ? Infinity : 0.01;
  for (const b of p.blocks) {
    const dx = Math.max(b.x - x, 0, x - (b.x + b.cols * COL));
    const dy = Math.max(b.y - y, 0, y - (b.y + HEAD + b.rows + FOOT));
    if (dx + dy < d) (d = dx + dy), (best = b);
  }
  return best;
}
export function cellAt(sheet: Sheet, x: number, y: number): Cell | null {
  return sheet.cells.find((c) => x >= c.x && x <= c.x + CELL && y >= c.y && y < c.y + c.h) ?? null;
}

/** Zoom towards the chosen cell when it is in view, else towards the middle. */
export function aim(from: View, k: number, c: Cell | undefined, s: Size): View {
  const x = c ? (c.x + CELL / 2 - from.x) * from.k : -1;
  const y = c ? (c.y - from.y) * from.k : -1;
  if (c && k >= TITLES && x > 0 && y > 0 && x < s.w && y < s.h) {
    const v = zoomAt(from, k, x, y);
    return reveal(v, { x: c.x, y: c.y, w: CELL, h: c.h }, s, { ...PAD, t: 56, b: 56 });
  }
  return zoomAt(from, k, s.w / 2, s.h / 2);
}
