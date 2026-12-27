// Everything on the sheet that is not a word. One pass over what is in view, sorted by colour so that 15,000 marks are a
// handful of state changes.
import type { IndexDomain } from "../../../contract";
import type { Size, View } from "./camera";
import { pitchOf, type Cell, type Sheet } from "./flow";
import { headTop, markHeight, over } from "./labels";
import { NAMES } from "./levels";
import { markOf, seenMarks, type LensId, type Mark } from "./lens";
import { CELL, COL, HEAD, type Block, type Plate } from "./plate";
import { heightOf, type Skin } from "./skin";

export interface Scene {
  plate: Plate;
  sheets: ReadonlyMap<string, Sheet>;
  index: ReadonlyMap<string, IndexDomain>;
  /** the open subject: the others step back */
  open: string | null;
  /** card names of the open subject, once known */
  names: (nodeId: string) => readonly { id: string }[] | null;
  lens: LensId;
  selected: string | null;
  hover: { domain: string; id: string } | null;
  /** the subject the keyboard is on, on the whole sheet */
  cursor: string | null;
  /** the chosen leaf lies open and speaks for itself */
  opened: boolean;
}

type Rects = Map<string, number[]>;
const push = (to: Rects, colour: string, x: number, y: number, w: number, h: number) => {
  const list = to.get(colour);
  if (list) list.push(x, y, w, h);
  else to.set(colour, [x, y, w, h]);
};

export function paint(g: CanvasRenderingContext2D, s: Size, dpr: number, v: View, scene: Scene, skin: Skin, resting: boolean): void {
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, s.w, s.h);
  // at rest, edges sit on whole device pixels; moving, they glide
  const snap = resting ? (n: number) => Math.round(n * dpr) / dpr : (n: number) => n;
  for (const b of scene.plate.blocks) {
    const x = (b.x - v.x) * v.k;
    const y = (b.y - v.y) * v.k;
    const w = (b.cols * COL - (COL - CELL)) * v.k;
    if (x > s.w || y > s.h || x + w < 0 || y + (HEAD + b.rows) * v.k < 0) continue;
    g.globalAlpha = scene.open && scene.open !== b.id ? 0.55 : 1;
    g.fillStyle = scene.cursor === b.id ? skin.ink : skin.rule;
    g.fillRect(snap(x), snap(headTop(b, v)), w, scene.cursor === b.id ? 3 : v.k < 6 ? 1 : 2);
    const sheet = scene.sheets.get(b.id);
    const rects: Rects = new Map();
    if (sheet) cells(rects, sheet, s, v, scene, skin, snap);
    else ghost(rects, b, scene.index.get(b.id), v, skin);
    for (const [colour, list] of rects) {
      g.fillStyle = colour;
      for (let i = 0; i < list.length; i += 4) g.fillRect(list[i]!, list[i + 1]!, list[i + 2]!, list[i + 3]!);
    }
  }
  g.globalAlpha = 1;
  const open = scene.open ? scene.sheets.get(scene.open) : undefined;
  const c = open && scene.selected ? open.byId.get(scene.selected) : undefined;
  if (open && c) links(g, open, c, v, skin, snap);
}

function cells(rects: Rects, sheet: Sheet, s: Size, v: View, scene: Scene, skin: Skin, snap: (n: number) => number) {
  const { k } = v;
  // rules between branches stay faint until the names they carry are there
  const told = k >= NAMES * 0.98;
  if (told) for (const g of sheet.goesOn) push(rects, skin.hair, (g.x - v.x) * k, snap((g.y - v.y) * k), over(g.cols) * k, 1);
  const hovered = scene.hover?.domain === sheet.id ? scene.hover.id : null;
  const named = scene.open === sheet.id;
  for (const c of sheet.cells) {
    const x = snap((c.x - v.x) * k);
    const y = (c.y - v.y) * k;
    const box = c.h * k;
    if (y > s.h || y + box < 0 || x > s.w || x + over(c.span) * k < 0) continue;
    if (c.n.id === hovered) push(rects, skin.well, x - 4, y, CELL * k + 8, box + 2);
    // a top-level branch opens with a rule across its column
    if (c.head === 2 && (told || c.y > sheet.top + 0.1)) push(rects, told ? skin.rule : skin.hair, x, snap(y), over(c.span) * k, 1);
    const full = markHeight(k, c);
    // tall enough to round, a mark's upper edge is as sharp as its foot
    const level = full >= 2.5 ? snap : (n: number) => n;
    const base = snap(y + box - (k < 9 ? k * 0.19 : 1));
    if (!c.cards) {
      // nothing written yet: a short broken line where the cards will stand
      if (k > 5 && !c.head) for (let i = 0; i < 3; i++) push(rects, skin.dash, x + i * 6, base - 1, 3, 1);
      continue;
    }
    const pitch = pitchOf(c.cards) * k;
    const gap = Math.min(3, Math.max(0.5, pitch * 0.22));
    const mark = markOf(scene.lens, c);
    const seen = scene.lens === "studied" || scene.lens === "hold" ? seenMarks(c, named ? scene.names(c.n.id) : null) : null;
    for (let i = 0; i < c.cards; i++) {
      const m: Mark = !seen || seen[i] ? mark : "slot";
      const h = Math.max(1, level(full * heightOf(m, scene.lens)));
      push(rects, skin.marks[m], x + i * pitch, base - h, pitch - gap, h);
    }
  }
}

/** Before a subject's tree is here: the lines it will fill, from the counts in the index. */
function ghost(rects: Rects, b: Block, d: IndexDomain | undefined, v: View, skin: Skin) {
  if (!d) return;
  const perCol = Math.ceil(d.nodes / b.cols);
  const len = Math.min(CELL, (d.cards / Math.max(1, d.leaves)) * pitchOf(0));
  const step = Math.min(1.25, b.rows / perCol);
  for (let i = 0; i < d.nodes; i++) {
    const col = Math.floor(i / perCol);
    push(rects, skin.hair, (b.x + col * COL - v.x) * v.k, (b.y + HEAD + (i % perCol) * step + 0.3 - v.y) * v.k, len * v.k, Math.min(0.5 * v.k, 4));
  }
}

/** What the chosen node rests on (solid) and what rests on it (broken): drawn for this node only. */
function links(g: CanvasRenderingContext2D, sheet: Sheet, c: Cell, v: View, skin: Skin, snap: (n: number) => number) {
  const { k } = v;
  const at = (q: Cell, side: 0 | 1) => ({ x: (q.x - v.x + (side ? CELL : 0)) * k + (side ? 3 : -3), y: (q.y + q.h / 2 - v.y) * k });
  g.strokeStyle = skin.ink;
  g.lineWidth = 1.25;
  const tie = (id: string, dash: number[]) => {
    const q = sheet.byId.get(id);
    if (!q || q === c) return;
    const right = q.x > c.x;
    const a = at(c, right ? 1 : 0);
    const b = at(q, right ? 0 : q.x < c.x ? 1 : 0);
    const bend = Math.max(14, Math.abs(b.x - a.x) * 0.45);
    g.setLineDash(dash);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.bezierCurveTo(a.x + (right ? bend : -bend), a.y, b.x + (q.x < c.x ? bend : -bend), b.y, b.x, b.y);
    g.stroke();
    g.setLineDash([]);
    g.strokeRect(snap((q.x - v.x) * k) - 3, snap((q.y - v.y) * k) + 0.5, snap(CELL * k) + 6, snap(q.h * k) + 1);
  };
  c.n.requires.forEach((id) => tie(id, []));
  c.n.required_by?.forEach((id) => tie(id, [4, 3]));
  g.lineWidth = 2;
  // a head is taller than its words: the ring keeps to the words
  const spare = Math.max(0, c.h * k - 34);
  g.strokeRect(snap((c.x - v.x) * k) - 4, snap((c.y - v.y) * k + spare), snap(CELL * k) + 8, snap(c.h * k + 2 - spare));
}
