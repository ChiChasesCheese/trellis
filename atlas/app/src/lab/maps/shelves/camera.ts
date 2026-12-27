// Where the sheet is seen from. Pure: a view is the sheet point at the stage's top left corner and the pixels one row takes.
export interface View {
  x: number;
  y: number;
  /** pixels per unit (one row) */
  k: number;
}
export interface Size {
  w: number;
  h: number;
}
export interface Box extends Size {
  x: number;
  y: number;
}
/** pixels of the stage kept free on each side */
export interface Inset {
  l: number;
  t: number;
  r: number;
  b: number;
}

export const toScreen = (v: View, x: number, y: number) => ({ x: (x - v.x) * v.k, y: (y - v.y) * v.k });
export const toSheet = (v: View, px: number, py: number) => ({ x: v.x + px / v.k, y: v.y + py / v.k });

/** The view that shows a box whole, centred, at most `max` pixels a row. */
export function fitBox(b: Box, s: Size, pad: Inset, max: number): View {
  const w = Math.max(1, s.w - pad.l - pad.r);
  const h = Math.max(1, s.h - pad.t - pad.b);
  const k = Math.min(w / b.w, h / b.h, max);
  return { k, x: b.x - (pad.l + (w - b.w * k) / 2) / k, y: b.y - (pad.t + (h - b.h * k) / 2) / k };
}

/** Zoom to `k` with the sheet point under (px, py) staying where it is. */
export function zoomAt(v: View, k: number, px: number, py: number): View {
  const p = toSheet(v, px, py);
  return { k, x: p.x - px / k, y: p.y - py / k };
}

/** Keeps some of the sheet on the stage: it may be pushed aside, never lost; a sheet smaller than the stage is centred. */
export function hold(v: View, sheet: Size, s: Size, pad: Inset): View {
  const axis = (at: number, size: number, stage: number, a: number, b: number) => {
    const free = stage - a - b - size * v.k;
    // a sheet that fits exactly has nowhere to go either
    if (free > -1) return -(a + free / 2) / v.k;
    const slack = stage * 0.35;
    return Math.min(Math.max(at, -(a + slack) / v.k), size - (stage - b - slack) / v.k);
  };
  return { k: v.k, x: axis(v.x, sheet.w, s.w, pad.l, pad.r), y: axis(v.y, sheet.h, s.h, pad.t, pad.b) };
}

/** Between two views, `t` in 0..1: the scale changes by equal ratios and one point of the sheet stays still, so a flight
 * reads as one movement towards a place, not as a pan plus a zoom. */
export function between(a: View, b: View, t: number): View {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const k = a.k * (b.k / a.k) ** t;
  const f = Math.abs(b.k / a.k - 1) < 1e-3 ? t : (1 / k - 1 / a.k) / (1 / b.k - 1 / a.k);
  return { k, x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

/** The least movement that brings a box inside the free part of the stage; the same view when it is there already. */
export function reveal(v: View, b: Box, s: Size, pad: Inset): View {
  const axis = (at: number, lo: number, size: number, stage: number, a: number, z: number) => {
    const from = (lo - at) * v.k;
    const to = from + size * v.k;
    if (from < a || size * v.k > stage - a - z) return lo - a / v.k;
    return to > stage - z ? lo + size - (stage - z) / v.k : at;
  };
  const x = axis(v.x, b.x, b.w, s.w, pad.l, pad.r);
  const y = axis(v.y, b.y, b.h, s.h, pad.t, pad.b);
  return x === v.x && y === v.y ? v : { k: v.k, x, y };
}

export const easeOut = (t: number): number => 1 - (1 - t) ** 3;
