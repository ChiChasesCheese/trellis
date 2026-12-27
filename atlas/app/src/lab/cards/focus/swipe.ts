// What a horizontal drag means. Pure: the hook only feeds it positions.
export type Axis = "x" | "y" | null;

/** Decided once, after the first few pixels: a page that scrolls up and down must win any doubt. */
export function axisOf(dx: number, dy: number): Axis {
  if (Math.hypot(dx, dy) < 10) return null;
  return Math.abs(dx) > Math.abs(dy) * 1.4 ? "x" : "y";
}

/** How far the page follows the finger: fully where there is a neighbour, a third of the way where there is none. */
export const follow = (dx: number, hasPrev: boolean, hasNext: boolean): number => ((dx > 0 ? hasPrev : hasNext) ? dx : dx / 3);

/** 1 next, -1 previous, 0 stay. A quarter of the width, or a quick flick. */
export function landing(dx: number, ms: number, width: number): 1 | -1 | 0 {
  const quick = Math.abs(dx) > 40 && Math.abs(dx) / Math.max(1, ms) > 0.5;
  if (!quick && Math.abs(dx) < width / 4) return 0;
  return dx < 0 ? 1 : -1;
}
