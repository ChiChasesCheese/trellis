// Which words stand on the map. Pure: candidates in, placed labels out. A label keeps one of a few fixed sizes and is never
// scaled; more of them appear as rows grow tall enough, the important ones first, and none covers another.
import type { Size, View } from "./camera";
import { plainName, type Cell, type Sheet } from "./flow";
import type { TNode } from "../../../tree";
import { TITLES } from "./levels";
import { fitName } from "../../ui/names";
import type { StopMark } from "../../ui/stops";
import { CELL, COL, emsOf, HEAD, shortTitle, TOP, type Block, type Plate } from "./plate";

/** `on`: a top-level branch goes on in this column */
export type Kind = "subject" | "top" | "on" | "branch" | "leaf" | "note" | "stop";
/** a stop of the route under way, as it is marked on the sheet */
export interface StopAt extends StopMark {
  domain: string;
  node: string;
}
export interface Label {
  key: string;
  kind: Kind;
  /** the subject, and the node when it is not the subject's own title */
  domain: string;
  cell: Cell | null;
  /** what it says; a subject's two lines are written by the stage */
  text: string;
  /** stage pixels, top left */
  x: number;
  y: number;
  /** room for the text */
  w: number;
  h: number;
  /** font size step, 0 the smallest */
  size: number;
  lines: 1 | 2;
  stop?: StopMark["state"];
}

const HEIGHT: Record<Kind, number> = { subject: 34, top: 14, on: 14, branch: 14, leaf: 14, note: 14, stop: 15 };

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
export function placeLabels(plate: Plate, sheets: ReadonlyMap<string, Sheet>, v: View, s: Size, noteOf: (n: TNode) => string = () => "", stops: readonly StopAt[] = []): Label[] {
  const out: Label[] = [];
  const { k } = v;
  const on = (x: number, y: number, w: number, h: number) => x < s.w && y < s.h && x + w > 0 && y + h > 0;
  const size = subjectSize(k);
  for (const b of plate.blocks) {
    const x = (b.x - v.x) * k;
    const y = headTop(b, v);
    const w = b.cols * COL * k - 8;
    if (on(x, y, w, SUBJECT_LINES[size]!)) out.push({ key: b.id, kind: "subject", domain: b.id, cell: null, text: "", lines: 1, x, y: y + 5, w, h: SUBJECT_LINES[size]!, size });
  }
  const marked = new Set<string>();
  // far out they crowd: the next one is there first, and none covers another
  for (const { domain, node, n, state } of [...stops].sort((p, q) => Number(q.state === "next") - Number(p.state === "next"))) {
    const c = sheets.get(domain)?.byId.get(node);
    if (!c) continue;
    marked.add(`${domain}/${node}`);
    const note = k >= TITLES && noteOf(c.n) ? NOTE.at(-1)! : 0;
    const x = (c.x + CELL - v.x) * k - STOP - note;
    const y = (c.y - v.y) * k + Math.min(2, (c.h * k - STOP) / 2);
    const free = out.every((o) => Math.abs(o.x - x) >= STOP || Math.abs(o.y - y) >= STOP);
    if (free && on(x, y, STOP, STOP)) out.push({ key: `${node}!`, kind: "stop", domain, cell: null, text: String(n), stop: state, lines: 1, x, y, w: STOP, h: STOP, size: 0 });
  }
  if (TOP * k < HEIGHT.top) return out;
  const big = k >= 28 ? 2 : k >= 19 ? 1 : 0;
  const leaves = k >= TITLES;
  for (const b of plate.blocks) {
    const sheet = sheets.get(b.id);
    if (!sheet || !on((b.x - v.x) * k, (b.y - v.y) * k, b.cols * COL * k, (b.rows + 12) * k)) continue;
    for (const g of sheet.goesOn) {
      const [x, y] = [(g.x - v.x) * k, (g.y - v.y) * k];
      const line = LINE.on[big]!;
      const w = over(g.cols) * k;
      if (on(x, y, w, TOP * k)) out.push({ key: `${g.n.id}@${g.x}`, kind: "on", domain: b.id, cell: null, ...topText(g.n, w, big, 1), x, y: y + TOP * k - line - 1, w, h: line, size: big });
    }
    // a name is printed once per run: the next of the same name, in the same column, goes on under it
    let last = "";
    for (const c of sheet.cells) {
      if (c.echo || (!c.head && !leaves)) continue;
      const name = `${c.x}/${plainName(c.n.title)}`;
      const again = name === last;
      // "X：总览" right under "X" says only what is new
      const title = c.head === 1 && last && name.startsWith(`${last}：`) ? name.slice(last.length + 1) : c.n.title;
      last = name;
      const kind: Kind = c.head === 2 ? "top" : c.head === 1 ? "branch" : "leaf";
      const box = c.h * k;
      // all names of a level come in together, not first those that happen to have room
      if (box < HEIGHT[kind] || (c.head === 1 && 2 * k < HEIGHT.branch - 0.01)) continue;
      const x = (c.x - v.x) * k;
      const y = (c.y - v.y) * k;
      const w = over(c.span) * k;
      if (!on(x, y, w, box)) continue;
      // the words stand on their cards: bottom aligned, just above the marks
      const under = c.cards || !c.head ? markHeight(k, c) + (big ? 3 : 1) : 1;
      const note = c.cards && leaves ? noteOf(c.n) : "";
      const room = (note ? NOTE[big]! : 0) + (marked.has(`${b.id}/${c.n.id}`) ? STOP + 4 : 0);
      const put = kind === "top" ? topText(c.n, w, big, box - under >= LINE.top[big]! * 2 ? 2 : 1) : { text: nameIn(title, w - room, NAME_SIZE[c.head ? "branch" : "leaf"][big]!), lines: 1 as const };
      const line = LINE[kind][big]! * put.lines;
      const top = y + Math.max(0, box - line - under);
      if (note) out.push({ key: `${c.n.id}#`, kind: "note", domain: b.id, cell: null, text: note, lines: 1, x: x + w - NOTE[big]!, y: top + line - LINE.note[big]!, w: NOTE[big]!, h: LINE.note[big]!, size: big });
      if (!again) out.push({ key: c.n.id, kind, domain: b.id, cell: c, ...put, x, y: top, w: w - room, h: line, size: big });
    }
  }
  return out;
}
export const LINE: Record<Kind, number[]> = { subject: SUBJECT_LINES, top: [14, 19, 22], on: [14, 19, 22], branch: [13, 17, 20], leaf: [12, 14, 19], note: [12, 14, 19], stop: [15, 15, 15] };
/** a stop's number, as wide as it is high */
const STOP = 15;
/** width of so many columns, without the gutter after the last */
export const over = (cols: number): number => cols * COL - (COL - CELL);

/** room for a note at the end of a row */
const NOTE = [34, 40, 46];
const TOP_SIZE = [12.5, 15, 17];
const NAME_SIZE = { branch: [11.2, 13.8, 15.8], leaf: [11, 12.5, 14.5] };
/** what a name says in so many half ems: asked for every name of every frame, so it is remembered */
const said = new Map<string, string>();
function nameIn(title: string, w: number, size: number): string {
  const room = Math.floor((w / (size * 1.04)) * 2);
  const key = `${room}/${title}`;
  let hit = said.get(key);
  if (hit === undefined) {
    if (said.size > 20000) said.clear();
    said.set(key, (hit = fitName(title, (s) => emsOf(s) * 2 <= room)));
  }
  return hit;
}
/** A top-level name as long as its place allows: whole, or without what stands in brackets or after a colon. */
function topText(n: TNode, w: number, size: number, lines: 1 | 2): { text: string; lines: 1 | 2 } {
  const wide = (t: string) => emsOf(t) * TOP_SIZE[size]! * 1.06;
  if (lines === 1 || wide(shortTitle(n.title)) <= w) return { text: nameIn(n.title, w / 1.02, TOP_SIZE[size]!), lines: 1 };
  return { text: shortTitle(n.title), lines: 2 };
}

/** Height of a card's mark. Far out it fills its row; as titles come in it sinks to a line under them. */
export function markHeight(k: number, c: Pick<Cell, "head" | "h">): number {
  const full = k * 0.62;
  if (k <= 9 && !c.head) return full;
  const near = Math.min(6, 1.4 + k * 0.11);
  if (c.head && (c.head === 2 ? TOP : 2) * k >= HEIGHT.branch) return Math.min(full, 3);
  if (k >= TITLES) return near;
  const t = (k - 9) / (TITLES - 9);
  return c.head ? full : full + (near - full) * t;
}
