// What the GPU draws, as plain arrays: sheets (boxes) and flats (rounded rectangles lying down). Pure, so the counts can be
// tested: one sheet per card, no more, no fewer.
import { AISLE, heightOf, SHEET } from "../table/measure";
import type { Table } from "../table/table";

/** A growing list of instances with three vec4 each; both shaders read this one shape. */
export class Instances {
  a: Float32Array;
  b: Float32Array;
  c: Float32Array;
  n = 0;
  constructor(public size: number) {
    this.a = new Float32Array(size * 4);
    this.b = new Float32Array(size * 4);
    this.c = new Float32Array(size * 4);
  }
  /** drops what does not fit: callers size the list beforehand */
  add(a: readonly number[], b: readonly number[], c: readonly number[]): void {
    if (this.n >= this.size) return;
    this.a.set(a, this.n * 4);
    this.b.set(b, this.n * 4);
    this.c.set(c, this.n * 4);
    this.n++;
  }
}

/** colours of the flats, by their place in the palette the shader is given */
export const Ink = { none: -1, table: 0, mat: 1, shadow: 2, rule: 3, ink: 4, tray: 5, wash: 6 } as const;
export const Paper = { plain: 0, studied: 1, tab: 2 } as const;

/** A steady small number for a sheet, so no two lie exactly alike and none moves between visits. */
export function wobble(n: number, salt: number): number {
  const x = Math.sin(n * 12.9898 + salt * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

/** Sheet `k` of `count`, first card on top. */
export function sheetAt(x: number, z: number, k: number, count: number, seed: number): [number, number, number, number] {
  return [x + wobble(seed + k, 1) * 0.022, (count - k - 0.5) * SHEET.t, z + wobble(seed + k, 2) * 0.018, wobble(seed + k, 3) * 0.016];
}
export const DIMS = [SHEET.w, SHEET.t * 0.94, SHEET.d, 0] as const;

export interface TableInstances {
  sheets: Instances;
  flats: Instances;
  shadows: Instances;
  /** the first sheet of a stack, by "subject/stack" index pair; its other sheets follow */
  first: Map<string, number>;
  /** the first of its two shadows */
  shade: Map<string, number>;
}
export const stackKey = (subject: number, stack: number): string => `${subject}/${stack}`;

/** `seen(subject, stack id)` says for each card of a stack, in order, whether it is studied; null when that is not known
 * yet, and then the first ones are shown as studied, since that is the order they are learned in. */
export function tableInstances(t: Table, seen: (subject: string, stack: string) => readonly boolean[] | null): TableInstances {
  let cards = 0;
  let stacks = 0;
  for (const s of t.subjects) for (const k of s.layout?.stacks ?? []) ((cards += k.cards + (k.weak ? 1 : 0)), stacks++);
  const sheets = new Instances(cards);
  const flats = new Instances(1 + t.subjects.length + stacks);
  const shadows = new Instances(stacks * 2);
  const first = new Map<string, number>();
  const shade = new Map<string, number>();
  const b = t.bounds;
  flats.add([b.x + b.w / 2, 0, b.z + b.d / 2, 0], [b.w * 9, b.d * 9, 0, 0], [Ink.table, Ink.none, 1, -1]);
  t.subjects.forEach((s, i) => flats.add([s.rect.x + s.rect.w / 2, 0, s.rect.z + s.rect.d / 2, 0], [s.rect.w, s.rect.d, AISLE * 0.4, -1], [Ink.mat, Ink.rule, 1, i]));
  t.subjects.forEach((s, i) =>
    s.layout?.stacks.forEach((k, j) => {
      if (!k.cards) return flats.add([k.x, 0, k.z, 0], [SHEET.w, SHEET.d, 0.07, -1], [Ink.none, Ink.rule, 1, i]);
      const h = heightOf(k.cards);
      shade.set(stackKey(i, j), shadows.n);
      shadows.add([k.x + 0.02, 0, k.z + 0.05, 0], [SHEET.w + 0.06, SHEET.d + 0.06, 0.1, 0.13], [Ink.shadow, Ink.none, 1, i]);
      shadows.add([k.x + h * 0.3, 0, k.z + h * 0.24, 0], [SHEET.w + h * 0.5, SHEET.d + h * 0.36, 0.16, 0.2 + h * 0.32], [Ink.shadow, Ink.none, 0.62, i]);
      first.set(stackKey(i, j), sheets.n);
      const known = seen(s.id, k.id);
      for (let c = 0; c < k.cards; c++) sheets.add(sheetAt(k.x, k.z, c, k.cards, sheets.n - c), DIMS, [(known ? known[c] : c < k.studied) ? Paper.studied : Paper.plain, i, 0, 0]);
      // a tab that looks out from under the top sheet, so it covers no name
      if (k.weak) sheets.add([k.x + SHEET.w * 0.28, h - SHEET.t * 1.5, k.z - SHEET.d * 0.5 - 0.1, 0], [0.42, 0.05, 0.4, 0], [Paper.tab, i, 0, 0]);
    }),
  );
  return { sheets, flats, shadows, first, shade };
}
