// The stops of the zoom. Between them the wheel moves freely; when it rests, the map comes to rest at the nearest one.
import { fitBox, type Inset, type Size, type View } from "./camera";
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

export const nearestStop = (stops: Stop[], k: number): Stop => stops.reduce((a, b) => (Math.abs(Math.log(b.k / k)) < Math.abs(Math.log(a.k / k)) ? b : a));
/** One step in or out from a scale that may lie between two stops. */
export const nextStop = (stops: Stop[], k: number, dir: 1 | -1): Stop | null =>
  dir === 1 ? (stops.find((s) => s.k > k * 1.05) ?? null) : (stops.filter((s) => s.k < k / 1.05).at(-1) ?? null);

/** How tall the opened leaf may be: it needs the lower part of the stage, so its cell stands in the upper third. */
export const leafTop = (s: Size): number => Math.max(PAD.t + LEAF, Math.min(s.h * 0.16, 150));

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
/** Whether a subject is on the stage whole at a scale. */
export const fits = (b: Block, k: number, s: Size): boolean => (b.cols * COL - (COL - CELL)) * k <= s.w && b.used * k <= s.h;
