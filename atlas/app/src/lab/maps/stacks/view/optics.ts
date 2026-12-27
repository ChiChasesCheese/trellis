// How the table is seen at each distance. Far off the camera leans and the paper is drawn thicker, all of it by the same
// factor, so heights compare; close up it stands over the names and paper is as thin as paper.
import { SHEET } from "../table/measure";

const FAR = 6.4;
/** fully upright from here */
const UPRIGHT = 24;
const STEEP = (54 * Math.PI) / 180;
const FLAT = (27 * Math.PI) / 180;
const THICK = 2.5;

/** 0 far off, 1 close up */
function near(ppu: number): number {
  const t = Math.min(1, Math.max(0, Math.log(ppu / FAR) / Math.log(UPRIGHT / FAR)));
  return t * t * (3 - 2 * t);
}
/** Angle away from straight down. */
export const pitchOf = (ppu: number): number => STEEP + (FLAT - STEEP) * near(ppu);
/** How much thicker than life a sheet is drawn: coming closer, a stack keeps its height on the screen until it is as high
 * as it should be, so nothing sinks or springs up under the hand. */
export const thickOf = (ppu: number): number => Math.min(THICK, Math.max(1, (THICK * FAR) / ppu));
/** Height of a stack as drawn at this zoom. */
export const riseOf = (cards: number, ppu: number): number => cards * SHEET.t * thickOf(ppu);
