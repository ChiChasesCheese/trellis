// The tray: where the cards of the chosen stack lie, one over the other, each showing its name. All in pixels of the map.
import type { Box, Viewport } from "./camera";
import { linesOf } from "./text";

export interface Strip {
  /** from the top of the list */
  y: number;
  h: number;
}
export interface TrayPlan {
  tray: Box;
  /** the part of the tray the cards scroll in */
  list: Box;
  strips: Strip[];
  /** every card is this high; all but the last are covered from the end of their strip on */
  face: number;
  content: number;
  /** what is left of the map beside or above the tray */
  room: Box;
}

const EDGE = 16;
const INSET = 10;
export const NAME_PX = 14;
export const NAME_LINE = 20;
/** room for a card's number and mark before its name, and its margins */
export const NAME_INSET = 64;
export const isNarrow = (v: Viewport): boolean => v.w < 720;

export function planTray(v: Viewport, headH: number, names: readonly string[], touch: boolean): TrayPlan {
  const narrow = isNarrow(v);
  const w = narrow ? v.w : Math.min(400, Math.max(320, v.w * 0.27));
  const most = narrow ? Math.round(v.h * 0.64) : v.h - EDGE * 2;
  const inner = w - INSET * 2;
  const least = touch || narrow ? 46 : 36;
  let y = 0;
  const strips = names.map((n): Strip => {
    const strip = { y, h: Math.max(least, (linesOf(n, NAME_PX, inner - NAME_INSET) > 1 ? 2 : 1) * NAME_LINE + 14) };
    y += strip.h;
    return strip;
  });
  const last = strips[strips.length - 1];
  const natural = Math.round(inner * 0.5);
  const covered = last ? y - last.h : 0;
  const space = most - headH - INSET - covered;
  const face = last ? Math.max(last.h + 72, Math.min(natural, space)) : 0;
  const content = last ? covered + face : 0;
  const h = Math.min(most, headH + content + (last ? INSET : 0));
  const tray: Box = narrow ? { x: 0, y: v.h - h, w, h } : { x: v.w - w - EDGE, y: EDGE, w, h };
  const list: Box = { x: tray.x + INSET, y: tray.y + headH, w: inner, h: Math.max(0, h - headH - INSET) };
  const room: Box = narrow ? { x: 12, y: 12, w: v.w - 24, h: v.h - h - 24 } : { x: 24, y: 24, w: v.w - w - EDGE - 48, h: v.h - 48 };
  return { tray, list, strips, face, content, room };
}

/** Card `i` where it lies now, scrolled; the whole sheet, not only the part that shows. */
export const cardBox = (p: TrayPlan, i: number, scroll: number): Box => ({ x: p.list.x, y: p.list.y + p.strips[i]!.y - scroll, w: p.list.w, h: p.face });
/** Scroll that brings card `i` into the list. */
export function scrollTo(p: TrayPlan, i: number, scroll: number): number {
  const s = p.strips[i];
  if (!s) return scroll;
  const end = i === p.strips.length - 1 ? s.y + p.face : s.y + s.h;
  return Math.max(0, Math.min(p.content - p.list.h, s.y < scroll ? s.y : end > scroll + p.list.h ? end - p.list.h : scroll));
}

/** Card `i` pulled out of the row so that `lines` of it can be read: it starts where its name stands and ends with some
 * later strip, or, low in the list, reaches up instead. It always covers its own strip, so it stays under the pointer.
 * `from` to `to` are the cards whose names it hides. */
export function pullOut(p: TrayPlan, i: number, scroll: number, lines: number): { box: Box; from: number; to: number } | null {
  const own = p.strips[i];
  if (!own) return null;
  const last = p.strips.length - 1;
  const endOf = (k: number) => (k === last ? p.content : p.strips[k]!.y + p.strips[k]!.h);
  const need = Math.min(p.list.h, Math.max(own.h, lines * NAME_LINE + 26));
  const floor = scroll + p.list.h;
  let from = i;
  let to = i;
  while (to < last && endOf(to) - own.y < need) to++;
  let end = to === last ? Math.min(p.content, Math.max(own.y + need, p.strips[last]!.y + p.strips[last]!.h)) : endOf(to);
  if (end > floor + 1) {
    end = Math.max(floor, own.y + own.h);
    while (from > 0 && end - p.strips[from]!.y < need) from--;
  }
  const y = p.strips[from]!.y;
  return { from, to, box: { x: p.list.x - 5, y: p.list.y + y - scroll, w: p.list.w + 10, h: end - y } };
}
