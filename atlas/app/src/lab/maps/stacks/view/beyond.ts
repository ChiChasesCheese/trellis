// How much of the open subject lies past each edge of the window, so the edge can say so.
import type { Rect } from "../table/measure";
import { boxOf, poseOf, type Camera, type Viewport } from "./camera";

export type Side = "left" | "right" | "up" | "down";
export type Beyond = Record<Side, number>;

export function beyond(parts: readonly Rect[], c: Camera, v: Viewport): Beyond {
  const out: Beyond = { left: 0, right: 0, up: 0, down: 0 };
  const pose = poseOf(c, v);
  for (const r of parts) {
    const b = boxOf(c, v, r, 0, pose);
    const x = { left: -(b.x + b.w), right: b.x - v.w };
    const y = { up: -(b.y + b.h), down: b.y - v.h };
    // a part past a corner is counted where the way to it is longer
    const [side, far] = ([["left", x.left / v.w], ["right", x.right / v.w], ["up", y.up / v.h], ["down", y.down / v.h]] as const).reduce((a, b) => (b[1] > a[1] ? b : a));
    // nearly all of it out of sight counts as out of sight
    if (far > -0.02) out[side]++;
  }
  return out;
}
