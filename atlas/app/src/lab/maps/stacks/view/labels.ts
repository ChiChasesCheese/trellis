// Which names are written where. Pure: camera and layout in, boxes out, no two of them overlapping. Order is priority.
import { BAND_PX, nameDepth, SECTION_PX, SUBJECT_PX } from "../table/gutters";
import { CELL, HEAD, SHEET, SUBJECT_HEAD } from "../table/measure";
import type { PlacedBand, PlacedSection } from "../table/subject";
import type { Subject, Table } from "../table/table";
import { boxOf, poseOf, project, type Box, type Camera, type Viewport } from "./camera";
import { riseOf } from "./optics";
import { linesOf, textWidth } from "./text";
import { isNarrow } from "./tray";

export type LabelKind = "subject" | "band" | "section" | "face" | "chip";
export interface Label extends Box {
  key: string;
  kind: LabelKind;
  text: string;
  /** second, quieter part: how much is studied */
  note?: string;
  px: number;
  lines: number;
  strong?: boolean;
  /** 1 unless it is coming or going */
  alpha?: number;
  /** a place without cards */
  empty?: boolean;
  /** pinned to the edge of the view because its own place has scrolled out */
  pinned?: boolean;
}
export interface LabelInput {
  table: Table;
  camera: Camera;
  view: Viewport;
  /** the open subject, or null for all */
  open: string | null;
  /** under the pointer or the keyboard: always named */
  point: { subject: string; stack: number } | null;
  /** the subject the camera leans over, or has just left, and how far: names cross over with it, 0 to 1 */
  front: string | null;
  lean: number;
  /** covered by the tray and the controls */
  taken: readonly Box[];
  /** these stacks are on the tray or in the air: their sheets are not there to write on */
  lifted: readonly string[];
}

/** A sheet is wide enough to write on from here. */
export const FACE_MIN = 58;
export const MOST = 260;
const EDGE = 10;

export const overlaps = (a: Box, b: Box, air = 0): boolean => a.x < b.x + b.w + air && b.x < a.x + a.w + air && a.y < b.y + b.h + air && b.y < a.y + a.h + air;

export function placeLabels(i: LabelInput): Label[] {
  const { view, table } = i;
  const out: Label[] = [];
  const put = (l: Label, air = 3): boolean => {
    if (l.w < 12 || l.x > view.w - 12 || l.y > view.h - 8 || l.x + l.w < 12 || l.y + l.h < 4 || out.length >= MOST) return false;
    if (i.taken.some((b) => overlaps(b, l)) || out.some((o) => overlaps(o, l, air))) return false;
    out.push(l);
    return true;
  };
  if (i.point) {
    const s = table.subjects.find((s) => s.id === i.point!.subject);
    const l = s && chipOf(s, i.point.stack, i);
    if (l) out.push(l);
  }
  const front = i.lean > 0.03 ? table.subjects.find((s) => s.id === i.front) : undefined;
  if (front) subjectLabel(front, i, put);
  if (front?.layout) inside(front, i, put);
  for (const s of table.subjects) if (s !== front) subjectLabel(s, i, put);
  return out;
}

/** Screen height of the lowest line a name may stand on in front of these rows: above every stack behind it on the page. */
function lineAbove(i: LabelInput, x: number, z: number, tops: readonly number[], pose = poseOf(i.camera, i.view)): number {
  const back = (CELL.d - SHEET.d) / 2;
  return Math.min(...tops.map((cards, row) => project(i.camera, i.view, x, riseOf(cards, i.camera.ppu), z + row * CELL.d + back, pose).y));
}
const clamp = (a: number, low: number, high: number) => Math.min(high, Math.max(low, a));

function subjectLabel(s: Subject, i: LabelInput, put: (l: Label) => boolean): void {
  const { camera, view } = i;
  const own = s.id === i.front ? i.lean : 0;
  // the names of the other subjects step back, and leave when there is no room to pass between them
  const alpha = s.id === i.front ? 1 : 1 - i.lean * clamp((camera.ppu - 6) / 8, 0.45, 1);
  if (alpha < 0.03) return;
  const p = project(camera, view, s.rect.x + 1, 0, s.rect.z);
  const end = project(camera, view, s.rect.x + s.rect.w - 0.6, 0, s.rect.z + 0.35);
  const room = end.x - p.x;
  const strip = project(camera, view, s.rect.x + 1, 0, s.rect.z + (s.layout?.head ?? SUBJECT_HEAD)).y;
  const fits = textWidth(s.title, SUBJECT_PX) * 1.05 > room ? 12 : SUBJECT_PX;
  const deep = Math.max(0, strip - p.y);
  const px = clamp((project(camera, view, s.rect.x + 1, 0, s.rect.z + SUBJECT_HEAD).y - p.y) * 0.55, fits + (15 - fits) * own, 20 + 9 * own);
  // from afar the name stands on the depth kept free for it, so it does not move when the stacks arrive; opened, on the
  // names of the parts
  const far = project(camera, view, s.rect.x + 1, 0, s.rect.z + nameDepth(isNarrow(view))).y - 2;
  const above = far + (strip - 7 - deep * 0.05 - far) * own - px * 1.3;
  const name = textWidth(s.title, px) * 1.05;
  const note = `${s.studied} / ${s.cards}`;
  const noteW = textWidth(note, Math.max(11.5, px * 0.62)) + 12;
  const withNote = name + noteW <= room;
  const h = px * 1.3;
  // zoomed in on all subjects: the name waits at the edge while its mat is in sight (an open subject is named by its parts)
  const pinned = i.open !== s.id && !own && p.y < 0 && project(camera, view, s.rect.x, 0, s.rect.z + s.rect.d).y > EDGE + 70;
  const x = pinned ? Math.max(p.x, Math.min(EDGE, end.x - 60)) : p.x;
  put({ key: `s:${s.id}`, kind: "subject", pinned, text: s.title, note: withNote ? note : undefined, px, lines: 1, alpha, x, y: pinned ? EDGE : above, w: Math.min(end.x - x, name + (withNote ? noteW : 4) + (pinned ? 14 : 0)), h });
}

function inside(s: Subject, i: LabelInput, put: (l: Label, air?: number) => boolean): void {
  const { camera, view, lean } = i;
  const layout = s.layout!;
  const pose = poseOf(camera, view);
  /** a name above its part of the table, kept at the edge of the view while that part is still in sight */
  const heading = (kind: "band" | "section", part: PlacedSection | PlacedBand, from: number, wide: number, size: number, under: number) => {
    const at = project(camera, view, from + 0.12, 0, part.z, pose);
    const end = { x: project(camera, view, part.x + part.w, 0, part.z, pose).x, y: project(camera, view, part.x, 0, part.z + part.d, pose).y };
    if (end.y < 0 || at.y > view.h || end.x < 0 || at.x > view.w) return;
    const top = EDGE + under;
    const pinned = at.y < top && end.y > top + 70;
    const x = Math.max(at.x, Math.min(EDGE, end.x - 60));
    const room = (pinned ? end.x : Math.min(end.x, at.x + wide * camera.ppu)) - x + (kind === "band" ? -3 : 2);
    const line = lineAbove(i, from, part.z + part.strip, part.tops, pose);
    // the strip behind it ends where the row before it does
    const free = line - at.y + ((CELL.d - SHEET.d) / 2) * camera.ppu * pose.cos * 0.7;
    // the name of a branch gets a little smaller rather than being cut short; parts are all set in one size
    const across = kind === "band" ? (size * (room - 4)) / (textWidth(part.title, size) * 1.06) : size;
    const px = clamp(Math.min(across, pinned ? size : (free + 2) / 1.3), SECTION_PX, size);
    const want = textWidth(part.title, px) * 1.06 + 4;
    const lines = !pinned && want > room && free > px * 2.6 ? 2 : 1;
    const h = lines * px * 1.3;
    // no room for the name, or only for a letter or two: closer up there will be, and the name under the pointer tells
    if (!pinned && (free < h - 2 || room < Math.min(want, px * 4) * 0.9)) return;
    put({ key: `${kind[0]}:${part.id}`, kind, text: part.title, px, lines, alpha: lean, x, y: pinned ? top : line - h - Math.min(4, (free - h) / 2), w: Math.min(room, want) + (pinned ? 12 : 0), h: h + (pinned ? 6 : 0), pinned });
  };
  const line = pose.cos * camera.ppu;
  const small = clamp(HEAD * line * 0.62, SECTION_PX, 14.5);
  const big = clamp(line * 0.77, BAND_PX, 18);
  const pinnedBands = new Set<number>();
  layout.bands.forEach((b, k) => {
    if (!b.deep) return;
    if (project(camera, view, b.x, 0, b.z, pose).y < EDGE) pinnedBands.add(k);
    heading("band", b, b.from, b.room, big, 0);
  });
  for (const x of layout.sections) if (x.named) heading("section", x, x.x, x.w, layout.bands[x.band]!.deep ? small : Math.max(small, Math.min(16, small * 1.12)), pinnedBands.has(x.band) ? big * 1.3 + 12 : 0);
  const written = Math.min(lean, clamp((camera.ppu * SHEET.w - FACE_MIN) / 4, 0, 1));
  if (written < 0.05) return;
  const px = Math.min(15, Math.max(12, camera.ppu * 0.17));
  layout.stacks.forEach((k) => {
    if (i.lifted.includes(k.id)) return;
    const y = riseOf(k.cards, i.camera.ppu);
    const face = boxOf(camera, view, { x: k.x - SHEET.w / 2, z: k.z - SHEET.d / 2, w: SHEET.w, d: SHEET.d }, y, pose);
    if (face.x > view.w || face.x + face.w < 0 || face.y > view.h || face.y + face.h < 0) return;
    const front = layout.stacks[k.front];
    const edge = front ? project(camera, view, front.x, riseOf(front.cards, camera.ppu), front.z - SHEET.d / 2, pose).y : Infinity;
    const pad = Math.max(5, camera.ppu * 0.07);
    const h = Math.min(face.y + face.h, edge) - face.y - pad * 0.8;
    const lines = Math.floor(h / (px * 1.27) + 0.2);
    const w = face.w - pad * 2;
    if (lines < 1) return;
    put({ key: `f:${k.id}`, kind: "face", text: k.title, px, lines: Math.min(lines, 4), x: face.x + pad, y: face.y + pad * 0.8, w, h: Math.min(lines, linesOf(k.title, px, w)) * px * 1.27, strong: k.core, empty: !k.cards, alpha: written }, 0);
  });
}

/** The name of the stack under the pointer, above it, inside the view. */
function chipOf(s: Subject, at: number, i: LabelInput): Label | null {
  const k = s.layout?.stacks[at];
  if (!k || i.lifted.includes(k.id)) return null;
  const wide = i.camera.ppu * SHEET.w;
  if (wide >= FACE_MIN * 1.25 && linesOf(k.title, 13, wide - 14) <= 3) return null; // its own sheet says it in full
  const top = project(i.camera, i.view, k.x, riseOf(k.cards, i.camera.ppu), k.z - SHEET.d / 2);
  const part = s.layout!.sections[k.section]!;
  const written = i.camera.ppu * HEAD * 0.75 > 13 || part.id === k.id; // the part's own name stands readable beside it
  const note = [written ? "" : part.title.split(/[：:（(]/)[0], k.cards ? `${k.studied} / ${k.cards}` : ""].filter(Boolean).join("  ");
  const px = 13.5;
  const noteW = note ? textWidth(note, 12) * 1.05 + 12 : 0;
  const w = Math.min(400, textWidth(k.title, px) * 1.06 + noteW + 20);
  const lines = Math.min(3, linesOf(k.title, px, w - 20 - noteW));
  const h = lines * px * 1.35 + 10;
  const y = top.y - h - 8;
  return { key: "chip", kind: "chip", text: k.title, note, px, lines, w, h, x: Math.min(i.view.w - w - 8, Math.max(8, top.x - w / 2)), y: y < 8 ? project(i.camera, i.view, k.x, 0, k.z + SHEET.d / 2).y + 8 : y };
}
