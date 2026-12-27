// The camera over the table, as arithmetic: no three.js here, so picking, labels and tests need no GPU. The renderer sets
// its own camera from the same numbers (`poseOf`), and a test holds the two together.
import type { Rect } from "../table/measure";

export interface Camera {
  /** the point of the table in the middle of the view */
  x: number;
  z: number;
  /** zoom: pixels per table unit at that point */
  ppu: number;
}
export interface Viewport {
  w: number;
  h: number;
}
export interface Point {
  x: number;
  y: number;
}
export interface Box extends Point {
  w: number;
  h: number;
}

/** A long lens: lines stay all but parallel, so the table reads as a plan and still has depth. */
export const FOV = (8 * Math.PI) / 180;
const LOW = 9;
const HIGH = 58;
const STEEP = (44 * Math.PI) / 180;
const FLAT = (27 * Math.PI) / 180;

/** Angle away from straight down. Far off it leans, so the heights of the stacks show; close up it stands over the names. */
export function pitchOf(ppu: number): number {
  const t = Math.min(1, Math.max(0, Math.log(ppu / LOW) / Math.log(HIGH / LOW)));
  return STEEP + (FLAT - STEEP) * t * t * (3 - 2 * t);
}

export const focal = (v: Viewport): number => v.h / 2 / Math.tan(FOV / 2);

export interface Pose {
  /** focal length in pixels, distance from the point looked at, and the angle's sine and cosine */
  f: number;
  dist: number;
  sin: number;
  cos: number;
}
export function poseOf(c: Camera, v: Viewport): Pose {
  const a = pitchOf(c.ppu);
  const f = focal(v);
  return { f, dist: f / c.ppu, sin: Math.sin(a), cos: Math.cos(a) };
}

export function project(c: Camera, v: Viewport, x: number, y: number, z: number, p = poseOf(c, v)): Point {
  const dz = z - c.z;
  const scale = p.f / (p.dist - y * p.cos - dz * p.sin);
  return { x: v.w / 2 + (x - c.x) * scale, y: v.h / 2 - (y * p.sin - dz * p.cos) * scale };
}

/** The point of the horizontal plane at height `y` that is drawn at a pixel. */
export function planeAt(c: Camera, v: Viewport, px: number, py: number, y = 0, p = poseOf(c, v)): { x: number; z: number } {
  const up = (v.h / 2 - py) / p.f;
  const dz = (up * (p.dist - y * p.cos) - y * p.sin) / (up * p.sin - p.cos);
  return { x: c.x + ((px - v.w / 2) / p.f) * (p.dist - y * p.cos - dz * p.sin), z: c.z + dz };
}

/** The pixels a rectangle of the table covers (the box around it: the far edge is a little shorter). */
export function boxOf(c: Camera, v: Viewport, r: Rect, y = 0, p = poseOf(c, v)): Box {
  const a = project(c, v, r.x, y, r.z, p);
  const b = project(c, v, r.x + r.w, y, r.z, p);
  const e = project(c, v, r.x, y, r.z + r.d, p);
  const g = project(c, v, r.x + r.w, y, r.z + r.d, p);
  const left = Math.min(a.x, e.x);
  const top = Math.min(a.y, b.y);
  return { x: left, y: top, w: Math.max(b.x, g.x) - left, h: Math.max(e.y, g.y) - top };
}

export interface Limits {
  min: number;
  max: number;
  bounds: Rect;
}
export function clampCamera(c: Camera, l: Limits): Camera {
  const inside = (a: number, from: number, size: number) => Math.min(from + size, Math.max(from, a));
  return { x: inside(c.x, l.bounds.x, l.bounds.w), z: inside(c.z, l.bounds.z, l.bounds.d), ppu: inside(c.ppu, l.min, l.max - l.min) };
}

/** Zoom so that the point of the table under the pointer stays under it, although the angle changes with the zoom. */
export function zoomAt(c: Camera, v: Viewport, at: Point, ppu: number): Camera {
  const from = planeAt(c, v, at.x, at.y);
  const to = planeAt({ ...c, ppu }, v, at.x, at.y);
  return { x: c.x + from.x - to.x, z: c.z + from.z - to.z, ppu };
}

/** Drag: the table follows the finger. */
export function dragBy(c: Camera, v: Viewport, from: Point, to: Point): Camera {
  const a = planeAt(c, v, from.x, from.y);
  const b = planeAt(c, v, to.x, to.y);
  return { ...c, x: c.x + a.x - b.x, z: c.z + a.z - b.z };
}

/** Moves so that a table point lands on a pixel. */
export function bring(c: Camera, v: Viewport, x: number, z: number, to: Point): Camera {
  const at = planeAt(c, v, to.x, to.y);
  return { ...c, x: c.x + x - at.x, z: c.z + z - at.z };
}

/** The view that shows a whole rectangle inside `room` (part of the viewport). `fill` fits its width only and starts at
 * its top, for a tall table on a phone. */
export function fit(v: Viewport, r: Rect, room: Box, max: number, fill = false): Camera {
  const mid = { x: r.x + r.w / 2, z: r.z + r.d / 2 };
  let lo = 0.5;
  let hi = max;
  const fits = (ppu: number) => {
    const b = boxOf({ ...mid, ppu }, v, r);
    return b.w <= room.w && (fill || b.h <= room.h);
  };
  if (!fits(hi)) for (let i = 0; i < 24; i++) fits((lo + hi) / 2) ? (lo = (lo + hi) / 2) : (hi = (lo + hi) / 2);
  else lo = hi;
  let c: Camera = { ...mid, ppu: lo };
  const b = boxOf(c, v, r);
  const top = fill && b.h > room.h ? room.y : room.y + (room.h - b.h) / 2;
  const at = planeAt(c, v, v.w / 2 + b.x + b.w / 2 - (room.x + room.w / 2), v.h / 2 + b.y - top);
  c = { ...c, x: at.x, z: at.z };
  return c;
}

/** The smallest move that brings a rectangle into `room`; the same camera when it is there already. */
export function reveal(c: Camera, v: Viewport, r: Rect, room: Box, rise = 0): Camera {
  const b = boxOf(c, v, r);
  const top = Math.min(b.y, boxOf(c, v, r, rise).y);
  const h = b.y + b.h - top;
  const shift = (from: number, size: number, start: number, room: number) => (size > room || from < start ? start - from : from + size > start + room ? start + room - from - size : 0);
  const dx = shift(b.x, b.w, room.x, room.w);
  const dy = shift(top, h, room.y, room.h);
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return c;
  const mid = { x: v.w / 2, y: v.h / 2 };
  return dragBy(c, v, mid, { x: mid.x + dx, y: mid.y + dy });
}
