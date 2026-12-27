// How the paper is seen: its scale, and how far the window has scrolled. Around the picture lies a margin of fixed width, so any
// point of it can stay under the pointer while it grows.
import type { Picture } from "./layout";

export interface View {
  z: number;
  /** scroll, in pixels */
  l: number;
  t: number;
}
export interface Margin {
  x: number;
  y: number;
}
export interface Rect extends Margin {
  w: number;
  h: number;
}
type Size = { w: number; h: number };

export const [MIN, MAX] = [0.4, 1.6];
/** names are ten pixels high here: the whole map is never shown smaller */
export const LEGIBLE = 0.7;
export const STEP = 1.25;
const AIR = { x: 32, y: 24 };
export const clampZ = (z: number): number => Math.min(MAX, Math.max(MIN, z));

export const marginOf = (pane: Size): Margin => ({ x: Math.round(pane.w / 2), y: Math.max(120, Math.round(pane.h / 2)) });

/** Another scale, with the point under (x, y) of the window staying there. */
export function zoomAt(v: View, z: number, x: number, y: number, m: Margin): View {
  const by = z / v.z;
  return { z, l: (v.l + x - m.x) * by + m.x - x, t: (v.t + y - m.y) * by + m.y - y };
}
/** A point of the picture in the middle of the window. */
export const centred = (x: number, y: number, z: number, pane: Size, m: Margin): View => ({ z, l: x * z + m.x - pane.w / 2, t: y * z + m.y - pane.h / 2 });
/** All that is unfolded, or null when its names would be too small to read. */
export function whole(pic: Pick<Picture, "w" | "h">, pane: Size, m: Margin): View | null {
  const z = Math.min(1, (pane.w - AIR.x) / pic.w, (pane.h - AIR.y) / pic.h);
  if (z < LEGIBLE) return null;
  const v = centred(pic.w / 2, pic.h / 2, z, pane, m);
  // on a phone the counts beside the last names need the room on the right
  return pane.w < 700 ? { ...v, l: m.x - 20 } : v;
}
/** Where to begin on a map too large to show whole: at a title, which on a phone stands at the left with its children beside it. */
export const beginAt = (p: { x: number; y: number; w: number }, z: number, pane: Size, m: Margin): View => {
  const v = centred(p.x + p.w / 2, p.y, z, pane, m);
  return pane.w < 700 ? { ...v, l: p.x * z + m.x - 20 } : v;
};
/** The least scrolling that brings a rectangle (in pixels of the scrolled content) into the window; the same view when it is there. */
export function reveal(v: View, r: Rect, pane: Size, edge: number): View {
  const axis = (at: number, from: number, size: number, room: number) => (from < at + edge || size > room - edge * 2 ? from - edge : Math.max(at, from + size - room + edge));
  const l = axis(v.l, r.x, r.w, pane.w);
  const t = axis(v.t, r.y, r.h, pane.h);
  return l === v.l && t === v.t ? v : { z: v.z, l, t };
}
/** Between two views in one movement: some point of the paper stays still all the way. */
export function mix(a: View, b: View, t: number, m: Margin): View {
  if (t >= 1) return b;
  const z = a.z * (b.z / a.z) ** t;
  const f = Math.abs(b.z - a.z) < 1e-3 ? t : (z - a.z) / (b.z - a.z);
  // where the picture's corner stands in the window goes evenly with the scale
  const at = (from: number, to: number, margin: number) => margin - (margin - from + (from - to) * f);
  return { z, l: at(a.l, b.l, m.x), t: at(a.t, b.t, m.y) };
}
