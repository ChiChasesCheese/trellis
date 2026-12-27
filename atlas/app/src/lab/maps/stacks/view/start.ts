// Where a view begins: the table or a subject as a whole, or a large subject from its beginning, at a size it can be read in.
import { SUBJECT_HEAD, type Rect } from "../table/measure";
import type { Subject, Table } from "../table/table";
import { boxOf, bring, fit, planeAt, project, type Box, type Camera, type Viewport } from "./camera";
import { FACE_PPU } from "./labels";
import { isNarrow } from "./tray";

export const MAX_PPU = 150;
/** a subject opens at this size when all of it at once would be too small to read */
export const READ_PPU = 45;
/** of the bare edge of a mat, this much may lie outside a fitted view */
const MARGIN = 0.7;

/** `whole`: all of it, however small. */
export function startOf(v: Viewport, t: Table, s: Subject | undefined, whole: boolean, room: Box): Camera {
  if (!s) return fit(v, t.bounds, room, MAX_PPU, isNarrow(v) && !whole);
  // from its name to its last row: the name needs less room than from afar, and an empty edge none
  const above = Math.max(0, (s.layout?.head ?? SUBJECT_HEAD) - 2);
  const r: Rect = { x: s.rect.x + MARGIN, z: s.rect.z + above, w: s.rect.w - MARGIN * 2, d: Math.min(s.rect.d, s.layout?.bottom ?? s.rect.d) - above };
  const c = fit(v, r, room, MAX_PPU);
  return whole || c.ppu >= FACE_PPU ? c : fromStart({ ...c, ppu: READ_PPU }, v, r);
}

/** The beginning of `r` in the top left corner; its left edge, which leans outwards further down, stays in sight. */
function fromStart(c: Camera, v: Viewport, r: Rect): Camera {
  const at = bring(c, v, r.x, r.z, { x: 12, y: 28 });
  const low = Math.min(r.z + r.d, planeAt(at, v, 0, v.h).z);
  const [left, one] = [project(at, v, r.x, 0, low).x, project(at, v, r.x + 1, 0, low).x];
  const b = boxOf(at, v, { ...r, d: low - r.z });
  const spare = Math.max(0, (v.w - b.w) / 2 - 12);
  return { ...at, x: at.x - (12 + spare - left) / (one - left) };
}
