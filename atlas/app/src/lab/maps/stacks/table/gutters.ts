// Room for names. How much table a name takes depends on how large its subject is shown when it is opened, and that follows
// from its mat alone; so the strips above the stacks are cut to size here, and no name ever has to lie on a sheet.
import { textWidth } from "../view/text";
import { pitchOf, riseOf } from "../view/optics";
import { CELL, HEAD, SHEET, SUBJECT_HEAD, type Rect } from "./measure";

/** the smallest size names are set in, in pixels */
export const SECTION_PX = 11.5;
export const BAND_PX = 13;
export const SUBJECT_PX = 13;
/** a name may be cut, but not to fewer letters than say something */
const LETTERS = 5.6;
/** the view the strips are cut for: a laptop's window, or a phone, which never shows an open subject smaller than this */
const DESK = { w: 1330, h: 740 };
export const PHONE_PPU = 25;
/** below this, wider strips would only make the mat larger and the view smaller again; there is that much to spare */
const DESK_PPU = 12.8;

export interface Gutters {
  /** pixels per table unit when the open subject is in view as a whole */
  ppu: number;
  /** depth a name takes */
  line: number;
}
export function guttersOf(mat: Rect, phone: boolean): Gutters {
  let ppu = 40;
  for (let i = 0; i < 6; i++) ppu = Math.min(DESK.w / mat.w, DESK.h / (mat.d * Math.cos(pitchOf(ppu))), 60);
  ppu = Math.max(phone ? PHONE_PPU : DESK_PPU, ppu);
  const line = ppu * Math.cos(pitchOf(ppu));
  return { ppu, line: Math.max(HEAD, (BAND_PX * 1.3 + 5) / line) };
}

const BACK = (CELL.d - SHEET.d) / 2;
/** How far the stacks of a shelf reach up over the strip above it. `tops`: the tallest stack of each row, in cards. */
export function reachOf(tops: readonly number[], ppu: number): number {
  const lean = Math.tan(pitchOf(ppu));
  return Math.max(0, ...tops.map((cards, row) => riseOf(cards, ppu) * lean - row * CELL.d - BACK));
}
/** a window a little smaller than the one the strips are cut for still shows every name */
export const SMALLER = 0.82;

/** how large everything is drawn when all subjects are in view */
const ALL_PPU = { desk: 6.2, phone: 3.6 };
/** Depth a subject's name takes at the far edge of its mat; no stack reaches into it. */
export function nameDepth(phone: boolean): number {
  const ppu = phone ? ALL_PPU.phone : ALL_PPU.desk;
  return (SUBJECT_PX * 1.3 + 4) / (ppu * Math.cos(pitchOf(ppu)));
}
/** Depth above the first shelf, whose own strip is `strip` deep. `cards`: the tallest stack right below the name. */
export const headOf = (strip: number, cards: number, phone: boolean): number =>
  Math.max(SUBJECT_HEAD, nameDepth(phone) + reachOf([cards], phone ? ALL_PPU.phone : ALL_PPU.desk) - strip);
/** table width of a subject's name from afar */
export const nameSpan = (name: string, phone: boolean): number => (textWidth(name, SUBJECT_PX) * 1.05 + 50) / (phone ? ALL_PPU.phone : ALL_PPU.desk);
/** Table width a name needs, whole if it is short, else the part that still says something. */
export const widthFor = (name: string, px: number, g: Gutters): number => (Math.min(textWidth(name, px) * 1.06, px * LETTERS) + 6) / g.ppu;
