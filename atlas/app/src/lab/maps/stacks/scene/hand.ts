// The way of a sheet from its stack to the tray and back: it lifts, turns its face to the reader, and lies down on the card
// before it. The top sheet leaves first; on the way back the lowest is home first, so the stack closes in order.
import { footprint, SHEET } from "../table/measure";
import type { PlacedStack } from "../table/subject";
import { boxOf, poseOf, type Box, type Camera, type Viewport } from "../view/camera";
import { riseOf, thickOf } from "../view/optics";
import { cardBox, type TrayPlan } from "../view/tray";
import { DIMS, Ink, sheetAt, type Instances } from "./instances";
import { spring, type Sprung } from "./spring";

export interface Hand {
  stack: PlacedStack;
  /** index of its first sheet on the table */
  first: number;
  subject: number;
  plan: TrayPlan;
  scroll: number;
  to: 0 | 1;
  /** milliseconds since it was last sent somewhere */
  since: number;
  /** one per sheet, top first: 0 on the stack, 1 on the tray */
  sheets: Sprung[];
  tray: Sprung;
  /** the sheet pulled out to be read, and where it then lies */
  over: { card: number; box: Box } | null;
}
/** the last sheet leaves this long after the first, however many there are */
const SPREAD_MS = 50;
/** the tray hangs between the table and the reader, at this share of the distance */
const NEAR = 0.8;

export const newHand = (stack: PlacedStack, subject: number, plan: TrayPlan, scroll: number): Hand => ({
  stack, subject, plan, scroll, first: 0, to: 1, since: 0, over: null,
  tray: { x: 0, v: 0 },
  sheets: Array.from({ length: stack.cards }, () => ({ x: 0, v: 0 })),
});

/** Moves on by `ms`; true when every sheet has arrived. A sheet whose turn has not come goes on with what it was doing. */
export function stepHand(h: Hand, ms: number): boolean {
  h.since += ms;
  const n = h.sheets.length;
  let rest = spring(h.tray, h.to, ms);
  h.sheets.forEach((s, i) => {
    const turn = n > 1 ? ((h.to ? i : n - 1 - i) / (n - 1)) * SPREAD_MS : 0;
    const goal = h.since >= turn ? h.to : 1 - h.to;
    rest = spring(s, goal, ms) && goal === h.to && rest;
  });
  return rest;
}
export const isDown = (h: Hand): boolean => !h.to && !h.tray.x && h.sheets.every((s) => !s.x);
export const isUp = (h: Hand): boolean => h.to === 1 && h.tray.x === 1 && h.sheets.every((s) => s.x === 1);
export function settleHand(h: Hand): void {
  for (const s of [h.tray, ...h.sheets]) Object.assign(s, { x: h.to, v: 0 });
}

/** A box of the screen as a place in the room, `lift` closer to the reader. */
export function place(b: Box, c: Camera, v: Viewport, lift = 0): { x: number; y: number; z: number; scale: number; tilt: number } {
  const p = poseOf(c, v);
  const d = p.dist * NEAR - lift;
  const right = ((b.x + b.w / 2 - v.w / 2) / p.f) * d;
  const up = ((v.h / 2 - b.y - b.h / 2) / p.f) * d;
  return { x: c.x + right, y: (p.dist - d) * p.cos + up * p.sin, z: c.z + (p.dist - d) * p.sin - up * p.cos, scale: d / p.f, tilt: Math.atan2(p.sin, p.cos) };
}

export function writeHand(h: Hand, c: Camera, v: Viewport, kinds: (i: number) => number, out: Instances): void {
  const n = Math.min(h.plan.strips.length, h.sheets.length);
  const unit = poseOf(c, v).dist * 0.0006;
  const thick = thickOf(c.ppu);
  for (let i = 0; i < n; i++) {
    const t = h.sheets[i]!.x;
    const pulled = h.over?.card === i ? h.over.box : null;
    const box = pulled ?? cardBox(h.plan, i, h.scroll);
    // cards further down than the list shows wait at its end instead of flying past it
    box.y = Math.min(box.y, h.plan.list.y + h.plan.list.h);
    const to = place(box, c, v, unit * (pulled ? n + 2 : i + 1));
    const [x, y, z, yaw] = sheetAt(h.stack.x, h.stack.z, i, n, h.first + n - 1);
    const rise = Math.sin(Math.PI * t) * 0.5;
    const mix = (a: number, b: number) => a + (b - a) * t;
    out.add(
      [mix(x, to.x), mix(y * thick, to.y) + rise, mix(z, to.z), mix(yaw, 0)],
      [mix(DIMS[0], box.w * to.scale), mix(DIMS[1] * thick, SHEET.t), mix(DIMS[2], box.h * to.scale), mix(0, to.tilt)],
      [kinds(i), h.subject, !pulled && i < n - 1 && t > 0.9 ? h.plan.strips[i]!.h / h.plan.face : 0, pulled && t > 0.9 ? 1 : 0],
    );
  }
}

/** Where its sheets are on the screen just now: nothing is written there while they pass. */
export function sheetBoxes(h: Hand, c: Camera, v: Viewport): Box[] {
  const from = boxOf(c, v, footprint(h.stack), riseOf(h.stack.cards, c.ppu));
  return h.plan.strips.slice(0, h.sheets.length).map((_, i) => {
    const to = cardBox(h.plan, i, h.scroll);
    const t = h.sheets[i]!.x;
    const mix = (a: number, b: number) => a + (b - a) * t;
    return { x: mix(from.x, to.x), y: mix(from.y, to.y), w: mix(from.w, to.w), h: mix(from.h, to.h) };
  });
}

export function writeTray(h: Hand, c: Camera, v: Viewport, out: Instances): void {
  const t = h.tray.x;
  const add = (grow: number, dy: number, soft: number, fill: number, line: number, alpha: number) => {
    const b = h.plan.tray;
    const at = place({ x: b.x - grow, y: b.y - grow + dy, w: b.w + grow * 2, h: b.h + grow * 2 }, c, v);
    out.add([at.x, at.y, at.z, at.tilt], [(b.w + grow * 2) * at.scale, (b.h + grow * 2) * at.scale, 8 * at.scale, soft > 0 ? soft * at.scale : -1], [fill, line, alpha * t, -1]);
  };
  add(2, 10, 26, Ink.shadow, Ink.none, 1.4);
  add(0, 0, 0, Ink.tray, Ink.rule, 1);
}
