// One spring for everything that is dealt. It has no overshoot and keeps its speed, so a movement that is turned round
// midway slows, stops and comes back instead of jumping.
export interface Sprung {
  x: number;
  v: number;
}
/** per second; a sheet is within a two-hundredth of its place after 0.23 s */
const STIFF = 32;
const REST = 0.004;

/** The exact solution for a step of `ms`, whatever its length; true when it has come to rest at `goal`. */
export function spring(s: Sprung, goal: number, ms: number): boolean {
  const t = ms / 1000;
  const d = s.x - goal;
  const k = s.v + STIFF * d;
  const fall = Math.exp(-STIFF * t);
  s.x = goal + (d + k * t) * fall;
  s.v = (s.v - STIFF * k * t) * fall;
  if (Math.abs(s.x - goal) > REST || Math.abs(s.v) > STIFF * REST * 2) return false;
  s.x = goal;
  s.v = 0;
  return true;
}
