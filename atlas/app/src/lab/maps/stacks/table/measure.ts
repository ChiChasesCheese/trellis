// Sizes on the table, in table units. x runs right, z runs towards the reader, y is up.
export const SHEET = { w: 1.6, d: 1.2, t: 0.085 } as const;
/** one place on the table: a sheet and the air around it */
export const CELL = { w: 1.84, d: 1.78 } as const;
/** room for a section's name, a band's name, a subject's name */
export const HEAD = 1.05;
export const BAND_HEAD = 1.4;
export const SUBJECT_HEAD = 3.4;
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
export const heightOf = (cards: number): number => cards * SHEET.t;
export const within = (r: Rect, x: number, z: number): boolean => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d;
