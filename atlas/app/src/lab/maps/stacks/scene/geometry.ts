import { BufferAttribute, BufferGeometry } from "three";

/** A unit sheet with cut-round corners: its top and its rim. Nobody sees a sheet from below, so it has no underside. */
export function sheetGeometry(aspect: number): BufferGeometry {
  const R = 0.05;
  const STEPS = 3;
  const ring: [number, number][] = [];
  const corners = [[0.5, 0.5, 0], [-0.5, 0.5, 1], [-0.5, -0.5, 2], [0.5, -0.5, 3]] as const;
  for (const [cx, cz, turn] of corners)
    for (let i = 0; i <= STEPS; i++) {
      const a = ((turn + i / STEPS) * Math.PI) / 2;
      const rx = R / aspect;
      ring.push([cx - Math.sign(cx) * rx + Math.cos(a) * rx, cz - Math.sign(cz) * R + Math.sin(a) * R]);
    }
  const at: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  const n = ring.length;
  for (const [x, z] of ring) (at.push(x, 0.5, z), normal.push(0, 1, 0));
  for (let i = 1; i < n - 1; i++) index.push(0, i + 1, i);
  for (const [x, z] of ring) (at.push(x, 0.5, z, x, -0.5, z), normal.push(x, 0, z, x, 0, z));
  for (let i = 0; i < n; i++) {
    const a = n + i * 2;
    const b = n + ((i + 1) % n) * 2;
    index.push(a, b, a + 1, b, b + 1, a + 1);
  }
  return shape(at, index, normal);
}

/** A unit square lying on the table. */
export const flatGeometry = (): BufferGeometry => shape([-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5], [0, 2, 1, 0, 3, 2]);

function shape(at: number[], index: number[], normal?: number[]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(at), 3));
  if (normal) g.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  g.setIndex(index);
  return g;
}
