// The way of a sheet from its stack to the tray and back: it lifts, turns its face to the reader, and lies down on the card
// before it. Pure: progress in, poses out.
import { SHEET } from "../table/measure";
import type { PlacedStack } from "../table/subject";
import { poseOf, type Box, type Camera, type Viewport } from "../view/camera";
import { ease } from "../view/flight";
import { cardBox, type TrayPlan } from "../view/tray";
import { DIMS, Ink, sheetAt, type Instances } from "./instances";

export interface Hand {
  stack: PlacedStack;
  /** index of its first sheet on the table */
  first: number;
  subject: number;
  plan: TrayPlan;
  scroll: number;
  /** 0 on the stack, 1 on the tray */
  p: number;
  to: 0 | 1;
  /** sheet under the pointer or the focus, or -1 */
  over: number;
}
export const HAND_MS = 280;
/** share of the time by which the last sheet leaves after the first */
const SPREAD = 0.35;
/** the tray hangs between the table and the reader, at this share of the distance */
const NEAR = 0.8;

export const sheetProgress = (p: number, i: number, n: number, to: 0 | 1): number => {
  const turn = n > 1 ? (to ? i : n - 1 - i) / (n - 1) : 0;
  return to ? ease((p - turn * SPREAD) / (1 - SPREAD)) : 1 - ease((1 - p - turn * SPREAD) / (1 - SPREAD));
};

/** A box of the screen as a place in the room, `lift` closer to the reader. */
export function place(b: Box, c: Camera, v: Viewport, lift = 0): { x: number; y: number; z: number; scale: number; tilt: number } {
  const p = poseOf(c, v);
  const d = p.dist * NEAR - lift;
  const right = ((b.x + b.w / 2 - v.w / 2) / p.f) * d;
  const up = ((v.h / 2 - b.y - b.h / 2) / p.f) * d;
  return { x: c.x + right, y: (p.dist - d) * p.cos + up * p.sin, z: c.z + (p.dist - d) * p.sin - up * p.cos, scale: d / p.f, tilt: Math.atan2(p.sin, p.cos) };
}

export function writeHand(h: Hand, c: Camera, v: Viewport, kinds: (i: number) => number, out: Instances): void {
  const n = h.plan.strips.length;
  const unit = poseOf(c, v).dist * 0.0006;
  // cards further down than the list shows wait at its end instead of flying past it
  for (let i = 0; i < n; i++) {
    const t = sheetProgress(h.p, i, n, h.to);
    const full = cardBox(h.plan, i, h.scroll);
    const over = h.over === i;
    const box = { ...full, x: full.x - (over ? 5 : 0) };
    if (box.y > h.plan.list.y + h.plan.list.h) box.y = h.plan.list.y + h.plan.list.h;
    const to = place(box, c, v, unit * (i + 1));
    const [x, y, z, yaw] = sheetAt(h.stack.x, h.stack.z, i, n, h.first + n - 1);
    const rise = Math.sin(Math.PI * t) * 0.5;
    const mix = (a: number, b: number) => a + (b - a) * t;
    out.add(
      [mix(x, to.x), mix(y, to.y) + rise, mix(z, to.z), mix(yaw, 0)],
      [mix(DIMS[0], box.w * to.scale), SHEET.t, mix(DIMS[2], box.h * to.scale), mix(0, to.tilt)],
      [kinds(i), h.subject, i < n - 1 && t > 0.9 ? h.plan.strips[i]!.h / h.plan.face : 0, over && t > 0.9 ? 1 : 0],
    );
  }
}

export function writeTray(h: Hand, c: Camera, v: Viewport, out: Instances): void {
  const t = ease(h.p);
  const add = (grow: number, dy: number, soft: number, fill: number, line: number, alpha: number) => {
    const b = h.plan.tray;
    const at = place({ x: b.x - grow, y: b.y - grow + dy, w: b.w + grow * 2, h: b.h + grow * 2 }, c, v);
    out.add([at.x, at.y, at.z, at.tilt], [(b.w + grow * 2) * at.scale, (b.h + grow * 2) * at.scale, 8 * at.scale, soft > 0 ? soft * at.scale : -1], [fill, line, alpha * t, -1]);
  };
  add(2, 10, 26, Ink.shadow, Ink.none, 1.4);
  add(0, 0, 0, Ink.tray, Ink.rule, 1);
}
