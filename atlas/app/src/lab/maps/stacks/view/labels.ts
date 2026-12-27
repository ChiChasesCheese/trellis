// Which names are written where. Pure: camera and layout in, boxes out, no two of them overlapping. Order is priority.
import { BAND_HEAD, HEAD, heightOf, SHEET, SUBJECT_HEAD } from "../table/measure";
import type { Subject, Table } from "../table/table";
import { boxOf, poseOf, project, type Box, type Camera, type Viewport } from "./camera";
import { linesOf, textWidth } from "./text";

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
  /** in flight only the large names are drawn */
  moving: boolean;
  /** covered by the tray and the controls */
  taken: readonly Box[];
  /** this stack is on the tray: its sheet is not there to write on */
  lifted: string | null;
}

/** A sheet is wide enough to write on from here. */
export const FACE_MIN = 70;
export const MOST = 140;
const EDGE = 10;

export const overlaps = (a: Box, b: Box, air = 0): boolean => a.x < b.x + b.w + air && b.x < a.x + a.w + air && a.y < b.y + b.h + air && b.y < a.y + a.h + air;

export function placeLabels(i: LabelInput): Label[] {
  const { camera, view, table } = i;
  const out: Label[] = [];
  const put = (l: Label, air = 3): boolean => {
    if (l.w < 24 || l.x > view.w - 12 || l.y > view.h - 8 || l.x + l.w < 12 || l.y + l.h < 4 || out.length >= MOST) return false;
    if (i.taken.some((b) => overlaps(b, l)) || out.some((o) => overlaps(o, l, air))) return false;
    out.push(l);
    return true;
  };
  const subject = i.open ? table.subjects.find((s) => s.id === i.open) : undefined;
  if (i.point) {
    const s = table.subjects.find((s) => s.id === i.point!.subject);
    const l = s && chipOf(s, i.point.stack, i);
    if (l) out.push(l);
  }
  if (!subject || camera.ppu < 14) for (const s of table.subjects) subjectLabel(s, i, put);
  else subjectLabel(subject, i, put);
  if (subject?.layout) inside(subject, i, put);
  return out;
}

function subjectLabel(s: Subject, i: LabelInput, put: (l: Label) => boolean): void {
  const p = project(i.camera, i.view, s.rect.x + 1, 0, s.rect.z);
  const row = project(i.camera, i.view, s.rect.x + 1, 0, s.rect.z + SUBJECT_HEAD).y;
  const end = project(i.camera, i.view, s.rect.x + s.rect.w - 0.6, 0, s.rect.z + 0.35);
  const room = end.x - p.x;
  const deep = SUBJECT_HEAD * i.camera.ppu * 0.75;
  const px = i.open === s.id ? Math.min(29, Math.max(15, deep * 0.5)) : Math.min(24, Math.max(textWidth(s.title, 13.5) * 1.05 > room ? 12 : 13.5, deep * 0.5));
  const name = textWidth(s.title, px) * 1.05;
  const note = `${s.studied} / ${s.cards}`;
  const noteW = textWidth(note, Math.max(11.5, px * 0.62)) + 12;
  const lines = deep > px * 2.8 ? Math.min(2, linesOf(s.title, px, room)) : 1;
  const withNote = lines === 1 && name + noteW <= room;
  // zoomed in on all subjects: the name waits at the edge while its mat is in sight (an open subject is named by its parts)
  const y = row - lines * px * 1.3 - deep * 0.12;
  const foot = project(i.camera, i.view, s.rect.x, 0, s.rect.z + s.rect.d).y;
  const pinned = i.open !== s.id && p.y < 0 && foot > EDGE + 70;
  const x = pinned ? Math.max(p.x, Math.min(EDGE, end.x - 60)) : p.x;
  put({ key: `s:${s.id}`, kind: "subject", pinned, text: s.title, note: withNote ? note : undefined, px, lines, x, y: pinned ? EDGE : Math.max(p.y + 2, y), w: Math.min(end.x - x, lines > 1 ? room : name + (withNote ? noteW : 4) + (pinned ? 14 : 0)), h: lines * px * 1.3 });
}

function inside(s: Subject, i: LabelInput, put: (l: Label, air?: number) => boolean): void {
  const { camera, view } = i;
  const layout = s.layout!;
  const pose = poseOf(camera, view);
  const line = pose.cos * camera.ppu;
  /** a name above its part of the table, kept at the edge of the view while that part is still in sight */
  const heading = (kind: "band" | "section", id: string, text: string, r: { x: number; z: number; w: number; d: number }, px: number, reach: number, under: number) => {
    const at = project(camera, view, r.x + 0.12, 0, r.z, pose);
    const end = project(camera, view, r.x + r.w, 0, r.z + r.d, pose);
    if (end.y < 0 || at.y > view.h || end.x < 0 || at.x > view.w) return;
    const want = textWidth(text, px) * 1.06 + 4;
    const top = EDGE + under;
    const pinned = at.y < top && end.y > top + 70;
    const x = Math.max(at.x, Math.min(EDGE, end.x - 60));
    const room = Math.max(end.x, at.x + reach * camera.ppu) - x - 4;
    const deep = (kind === "band" ? BAND_HEAD : HEAD) * line;
    const lines = !pinned && want > room && deep > px * 2.55 ? 2 : 1;
    // three letters and dots name nothing: wait until there is room, the name under the pointer still tells
    if (room < want && lines === 1 && room < px * 5.5) return;
    put({ key: `${kind[0]}:${id}`, kind, text, px, lines, x, y: pinned ? top : at.y + Math.max(0, (deep - lines * px * 1.3) * 0.75), w: Math.min(room, want) + (pinned ? 12 : 0), h: lines * px * 1.3 + (pinned ? 6 : 0), pinned });
  };
  const big = Math.min(19, Math.max(13, BAND_HEAD * line * 0.55));
  const small = Math.min(14.5, Math.max(11.5, HEAD * line * 0.62));
  const pinnedBands = new Set<number>();
  layout.bands.forEach((b, k) => {
    if (!b.deep) return;
    const top = project(camera, view, b.x, 0, b.z, pose).y;
    if (top < EDGE) pinnedBands.add(k);
    heading("band", b.id, b.title, b, big, 0, 0);
  });
  for (const x of layout.sections) if (x.named) heading("section", x.id, x.title, x, layout.bands[x.band]!.deep ? small : Math.max(small, Math.min(16, small * 1.12)), 0.6, pinnedBands.has(x.band) ? big * 1.3 + 12 : 0);
  if (i.moving || camera.ppu * SHEET.w < FACE_MIN) return;
  const px = Math.min(15, Math.max(12, camera.ppu * 0.17));
  layout.stacks.forEach((k) => {
    if (k.id === i.lifted) return;
    const y = heightOf(k.cards);
    const face = boxOf(camera, view, { x: k.x - SHEET.w / 2, z: k.z - SHEET.d / 2, w: SHEET.w, d: SHEET.d }, y, pose);
    if (face.x > view.w || face.x + face.w < 0 || face.y > view.h || face.y + face.h < 0) return;
    const front = layout.stacks[k.front];
    const edge = front ? project(camera, view, front.x, heightOf(front.cards), front.z - SHEET.d / 2, pose).y : Infinity;
    const pad = Math.max(5, camera.ppu * 0.07);
    const h = Math.min(face.y + face.h, edge) - face.y - pad;
    const lines = Math.floor(h / (px * 1.27) + 0.2);
    const w = face.w - pad * 2;
    if (lines < 1) return;
    put({ key: `f:${k.id}`, kind: "face", text: k.title, px, lines: Math.min(lines, 4), x: face.x + pad, y: face.y + pad * 0.8, w, h: Math.min(lines, linesOf(k.title, px, w)) * px * 1.27, strong: k.core, empty: !k.cards }, 0);
  });
}

/** The name of the stack under the pointer, above it, inside the view. */
function chipOf(s: Subject, at: number, i: LabelInput): Label | null {
  const k = s.layout?.stacks[at];
  if (!k || i.moving || k.id === i.lifted) return null;
  const wide = i.camera.ppu * SHEET.w;
  if (wide >= FACE_MIN * 1.25 && linesOf(k.title, 13, wide - 14) <= 3) return null; // its own sheet says it in full
  const top = project(i.camera, i.view, k.x, heightOf(k.cards), k.z - SHEET.d / 2);
  const part = s.layout!.sections[k.section]!;
  const written = i.camera.ppu * HEAD * 0.75 > 26 || part.id === k.id; // the part's own name stands readable beside it
  const note = [written ? "" : part.title.split(/[：:（(]/)[0], k.cards ? `${k.studied} / ${k.cards}` : ""].filter(Boolean).join("  ");
  const px = 13.5;
  const noteW = note ? textWidth(note, 12) * 1.05 + 12 : 0;
  const w = Math.min(400, textWidth(k.title, px) * 1.06 + noteW + 20);
  const lines = Math.min(3, linesOf(k.title, px, w - 20 - noteW));
  const h = lines * px * 1.35 + 10;
  const y = top.y - h - 8;
  return { key: "chip", kind: "chip", text: k.title, note, px, lines, w, h, x: Math.min(i.view.w - w - 8, Math.max(8, top.x - w / 2)), y: y < 8 ? project(i.camera, i.view, k.x, 0, k.z + SHEET.d / 2).y + 8 : y };
}
