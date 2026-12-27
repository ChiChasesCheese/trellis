// Sizes on the table, in table units. x runs right, z runs towards the reader, y is up.
export const SHEET = { w: 1.6, d: 1.2, t: 0.085 } as const;
/** one place on the table: a sheet and the air around it */
export const CELL = { w: 1.84, d: 1.78 } as const;
/** the least room above a section's stacks for its name, and above a subject's for its own; in a large subject,
 * shown smaller, letters need more table (see `gutters`) */
export const HEAD = 1.05;
export const SUBJECT_HEAD = 3.2;
export const PAD = 0.9;
export const SECTION_GAP = 0.6;
/** extra air before a band that begins in the middle of a shelf */
export const BAND_GAP = 0.7;
/** bare table between two subjects */
export const AISLE = 1.2;

export interface Rect {
  x: number;
  z: number;
  w: number;
  d: number;
}
export const within = (r: Rect, x: number, z: number): boolean => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d;
/** the mat under a stack that stands at `k` */
export const footprint = (k: { x: number; z: number }): Rect => ({ x: k.x - SHEET.w / 2, z: k.z - SHEET.d / 2, w: SHEET.w, d: SHEET.d });
