// Arrow keys: the nearest thing in that direction, by position.
export type Dir = "up" | "down" | "left" | "right";
export interface Spot {
  x: number;
  z: number;
}

export function walk(spots: readonly Spot[], from: number, dir: Dir): number {
  const a = spots[from];
  if (!a) return spots.length ? 0 : -1;
  const across = dir === "left" || dir === "right";
  const sign = dir === "right" || dir === "down" ? 1 : -1;
  let best = -1;
  let least = Infinity;
  spots.forEach((s, i) => {
    const ahead = (across ? s.x - a.x : s.z - a.z) * sign;
    const aside = Math.abs(across ? s.z - a.z : s.x - a.x);
    if (i === from || ahead < 0.2 || aside > ahead * 2.5) return;
    const cost = ahead + aside * 2.2;
    if (cost < least) ((least = cost), (best = i));
  });
  return best;
}
