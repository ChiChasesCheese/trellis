// What the reader asked to see, apart from the window it is seen in: from an aim the camera can be worked out again for
// any window and any table, so a resize never loses the place, and undoing it gives the same picture back.
import type { Rect } from "../table/measure";
import type { Subject, Table } from "../table/table";
import { bring, dragBy, boxOf, planeAt, type Box, type Camera, type Viewport } from "./camera";

/** A view of the reader's own: the camera, the window it was made in, and the thing on the table it was made over. */
export interface Own {
  at: "own";
  camera: Camera;
  view: Viewport;
  over: { subject: string; stack: string | null; x: number; z: number } | null;
}
/** `start`: the beginning, at a size names can be read in. `whole`: all of it, however small. */
export type Aim = { at: "start" } | { at: "whole" } | Own;

const near = <T,>(list: readonly T[], far: (t: T) => number): T | undefined => {
  let best: T | undefined;
  let least = Infinity;
  for (const t of list) {
    const d = far(t);
    if (d < least) ((least = d), (best = t));
  }
  return best;
};
const mid = (r: Rect) => ({ x: r.x + r.w / 2, z: r.z + r.d / 2 });
/** the subject that lies in the middle of the view, or nearest to it */
export const subjectAt = (t: Table, c: { x: number; z: number }): Subject | undefined =>
  near(t.subjects, ({ rect: r }) => Math.max(r.x - c.x, 0, c.x - r.x - r.w) + Math.max(r.z - c.z, 0, c.z - r.z - r.d));

export function ownView(camera: Camera, view: Viewport, t: Table, open: Subject | undefined, stack?: string | null): Own {
  const s = open ?? subjectAt(t, camera);
  if (!s) return { at: "own", camera, view, over: null };
  const stacks = s.layout?.stacks ?? [];
  const k = stacks.find((k) => k.id === stack) ?? near(stacks, (k) => Math.hypot(k.x - camera.x, k.z - camera.z));
  const at = k ?? mid(s.rect);
  return { at: "own", camera, view, over: { subject: s.id, stack: k?.id ?? null, x: at.x, z: at.z } };
}

/** The same view on the table as it lies now, in the window as it is now: what stood in its top left corner still does. */
export function resume(own: Own, view: Viewport, t: Table): Camera {
  let c = own.camera;
  const same = view.w === own.view.w && view.h === own.view.h;
  const s = own.over && t.subjects.find((s) => s.id === own.over!.subject);
  if (s) {
    const now = own.over!.stack ? s.layout?.stacks.find((k) => k.id === own.over!.stack) : mid(s.rect);
    if (now && Math.abs(now.x - own.over!.x) + Math.abs(now.z - own.over!.z) > 1e-9) c = { ...c, x: c.x + now.x - own.over!.x, z: c.z + now.z - own.over!.z };
  }
  if (same) return c;
  const corner = { x: 16, y: 16 };
  const p = planeAt(c, own.view, corner.x, corner.y);
  return bring(c, view, p.x, p.z, corner);
}

/** Keeps the table under the view. Seen whole it lies in the middle; the closer the view, the further its edge may come
 * in, up to the middle of the room, so that what lies at the edge can be looked at too. `all`: the zoom that shows it all. */
export function keepOver(wished: Camera, v: Viewport, bounds: Rect, room: Box, all: number): Camera {
  // first back to within a window of the table: from further off there is no telling where its edge is
  const within = (at: number, from: number, size: number, reach: number) => Math.min(from + size + reach, Math.max(from - reach, at));
  const c = { ...wished, x: within(wished.x, bounds.x, bounds.w, v.w / wished.ppu), z: within(wished.z, bounds.z, bounds.d, v.h / wished.ppu) };
  const loose = Math.min(1, Math.max(0, c.ppu / all - 1)) * 0.45;
  // an edge that is far out of sight has nothing to say, and may lie behind the camera
  const cut = (from: number, size: number, at: number, reach: number) => {
    const a = Math.max(from, Math.min(at, from + size) - reach);
    return [a, Math.min(from + size, Math.max(at, from) + reach) - a] as const;
  };
  const [x, w] = cut(bounds.x, bounds.w, c.x, (v.w / c.ppu) * 1.4);
  const [z, d] = cut(bounds.z, bounds.d, c.z, (v.h / c.ppu) * 1.8);
  const b = boxOf(c, v, { x, z, w, d });
  const shift = (from: number, size: number, start: number, room: number) => {
    const most = start + room * loose;
    const least = start + room - room * loose - size;
    if (least > most) return start + (room - size) / 2 - from;
    return from > most ? most - from : from < least ? least - from : 0;
  };
  const dx = shift(b.x, b.w, room.x, room.w);
  const dy = shift(b.y, b.h, room.y, room.h);
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return c;
  const m = { x: v.w / 2, y: v.h / 2 };
  return dragBy(c, v, m, { x: m.x + dx, y: m.y + dy });
}

