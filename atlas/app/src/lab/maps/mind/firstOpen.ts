// How a subject opens, and how tall its rows stand: whole levels as long as they fit the stage, then single branches in the
// room that is left, the ones under way before the others.
import { layMind, type Metrics, type Picture, type Twig } from "./layout";
import { GUTTER } from "./rows";
import { ROOT } from "./twigs";

type Stage = { w: number; h: number };
/** white kept around a picture that fits */
const AIR = { x: 32, y: 12 };
/** rows from close, still readable, to airy; branches opened one by one never make them closer than `EASY` */
const [CLOSE, EASY, AIRY] = [0.66, 0.75, 1.4];

export const fits = (pic: Picture, s: Stage): boolean => pic.w <= s.w - AIR.x && pic.h <= s.h - AIR.y;

/** The widest titles of each kind, so that a root, its branches and their leaves stand side by side in the stage. */
export function widest(root: Twig, s: Stage, both: boolean, width: Metrics["width"]): Metrics["max"] {
  const middle = Math.min(240, width(root));
  const side = Math.max(360, (s.w - AIR.x * 2 - middle) / (both ? 2 : 1) - GUTTER * 2);
  const branch = Math.min(300, side * 0.45);
  const used = root.kids().reduce((m, k) => Math.max(m, Math.min(branch, width(k))), 0);
  return { root: 240, subject: Math.min(420, side), branch, leaf: Math.min(340, side - used), card: 460 };
}

/** Rows as tall as the stage allows for what is open. */
export function rowsIn(root: Twig, open: ReadonlySet<string>, m: Metrics, both: boolean, s: Stage): number {
  const tall = (rows: number) => layMind(root, (k) => open.has(k), { ...m, rows }, both).h;
  let rows = Math.min(AIRY, Math.max(CLOSE, (s.h - AIR.y) / tall(1)));
  // rows are whole pixels: the last few that rounding added are taken back
  while (rows > CLOSE && tall(rows) > s.h - AIR.y) rows = Math.max(CLOSE, rows - 0.03);
  return rows;
}

export function firstOpen(root: Twig, m: Metrics, both: boolean, s: Stage): Set<string> {
  let open = new Set([ROOT]);
  const ok = (o: ReadonlySet<string>, rows: number) => fits(layMind(root, (k) => o.has(k), { ...m, rows }, both), s);
  const branches = (ts: Twig[]) => ts.filter((t) => t.kind === "branch" && t.count > 0);
  let level = branches(root.kids());
  while (level.length) {
    const next = new Set([...open, ...level.map((t) => t.key)]);
    if (!ok(next, CLOSE)) break;
    open = next;
    level = branches(level.flatMap((t) => t.kids()));
  }
  const under = (t: Twig) => (t.seen < t.cards ? t.seen : 0);
  for (const t of [...level].sort((a, b) => under(b) - under(a))) {
    const next = new Set([...open, t.key]);
    if (ok(next, EASY)) open = next;
  }
  return open;
}

/** The title nearest to the middle of the window: what stays in place when much folds at once. */
export function middle(pic: Picture, pad: { x: number; y: number }, s: { top: number; left: number; w: number; h: number }): string {
  const far = (p: Picture["items"][number]) => Math.abs(p.x + p.w / 2 + pad.x - s.left - s.w / 2) + Math.abs(p.y + pad.y - s.top - s.h / 2) * 2;
  return pic.items.reduce((a, b) => (far(b) < far(a) ? b : a)).t.key;
}
