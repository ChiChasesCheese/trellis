// Travel between two views. The path is van Wijk and Nuij's (2003): it rises, crosses and comes down so that the table
// passes at an even pace. Because the camera leans when it is high, the stacks stand up on the way.
import type { Camera, Viewport } from "./camera";

const RHO = 1.15;

export interface Flight {
  at: (t: number) => Camera;
  ms: number;
}

export function flight(a: Camera, b: Camera, v: Viewport, most = 300): Flight {
  const w0 = v.w / a.ppu;
  const w1 = v.w / b.ppu;
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const d = Math.hypot(dx, dz);
  const straight = d < 1e-4 || Math.max(d / w0, d / w1) < 0.12;
  let S = Math.abs(Math.log(w1 / w0)) / RHO;
  let along: (s: number) => { u: number; w: number };
  if (straight) along = (s) => ({ u: S ? s / S : s, w: w0 * (w1 / w0) ** (S ? s / S : 1) });
  else {
    const r2 = RHO * RHO;
    const b0 = (w1 * w1 - w0 * w0 + r2 * r2 * d * d) / (2 * w0 * r2 * d);
    const b1 = (w1 * w1 - w0 * w0 - r2 * r2 * d * d) / (2 * w1 * r2 * d);
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
    S = (Math.log(Math.sqrt(b1 * b1 + 1) - b1) - r0) / RHO;
    along = (s) => ({ u: ((w0 / (r2 * d)) * (Math.cosh(r0) * Math.tanh(RHO * s + r0) - Math.sinh(r0))), w: (w0 * Math.cosh(r0)) / Math.cosh(RHO * s + r0) });
  }
  return {
    ms: Math.min(most, 170 + 150 * S),
    at: (t) => {
      if (t >= 1) return b;
      if (t <= 0) return a;
      const e = along(ease(t) * (S || 1));
      return { x: a.x + dx * e.u, z: a.z + dz * e.u, ppu: v.w / e.w };
    },
  };
}

/** Leaves at once, arrives softly. */
export const ease = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - (1 - t) ** 3);
