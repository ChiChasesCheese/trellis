// What lies under the pointer. The layout is known, so this is arithmetic: no ray through a scene, no reading back pixels.
import { SHEET, within, type Rect } from "../table/measure";
import type { Subject, Table } from "../table/table";
import { planeAt, poseOf, type Camera, type Point, type Viewport } from "./camera";
import { riseOf } from "./optics";

export interface Hit {
  subject: Subject;
  /** index into the subject's layout, or -1 */
  stack: number;
  /** the part of the table whose name was hit, or that holds the stack */
  part: (Rect & { id: string }) | null;
}

export function pick(t: Table, c: Camera, v: Viewport, at: Point): Hit | null {
  const p = poseOf(c, v);
  const ground = planeAt(c, v, at.x, at.y, 0, p);
  const subject = t.subjects.find((s) => within(s.rect, ground.x, ground.z));
  // the top of a tall stack at the near edge is drawn beyond its own mat: ask the neighbour in front too
  const near = t.subjects.find((s) => s !== subject && s.layout && within(s.rect, ground.x, ground.z + riseOf(17, c.ppu) * p.sin / p.cos));
  for (const s of [near, subject]) {
    const stack = s ? stackAt(s, c, v, at, ground, p) : -1;
    if (s && stack >= 0) return { subject: s, stack, part: s.layout!.sections[s.layout!.stacks[stack]!.section]! };
  }
  if (!subject) return null;
  const { sections, bands } = subject.layout ?? { sections: [], bands: [] };
  const named = (r: Rect, strip: number, w = r.w) => within({ ...r, w, d: strip }, ground.x, ground.z);
  return { subject, stack: -1, part: bands.find((x) => x.deep && named({ ...x, x: x.from }, x.strip, x.room)) ?? sections.find((x) => named(x, x.strip)) ?? null };
}

const AIR = 0.12;
function stackAt(s: Subject, c: Camera, v: Viewport, at: Point, ground: { x: number; z: number }, p = poseOf(c, v)): number {
  const { stacks } = s.layout ?? { stacks: [] };
  let best = -1;
  for (let i = 0; i < stacks.length; i++) {
    const k = stacks[i]!;
    const tall = riseOf(k.cards, c.ppu);
    // the ray only ever runs away from the reader as it goes down, so a stack is hit between two depths
    if (Math.abs(k.x - ground.x) > SHEET.w / 2 + AIR + 0.4 || k.z - SHEET.d / 2 - AIR > ground.z + (tall * p.sin) / p.cos + 0.2 || k.z + SHEET.d / 2 + AIR < ground.z) continue;
    const top = planeAt(c, v, at.x, at.y, tall, p);
    const inX = Math.abs(k.x - (ground.x + top.x) / 2) <= SHEET.w / 2 + AIR;
    const crosses = top.z >= k.z - SHEET.d / 2 - AIR && ground.z <= k.z + SHEET.d / 2 + AIR;
    if (inX && crosses && (best < 0 || k.z > stacks[best]!.z)) best = i;
  }
  return best;
}
