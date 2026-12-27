// The geometry of reading a long page, without the page: numbers in, numbers out.

/** One card's place in the scroller's viewport, in pixels from its top edge. */
export interface Span {
  top: number;
  bottom: number;
}

/** the card being read is the last one whose heading is above this share of the viewport */
const LINE = 0.28;
export function cardAt(spans: Span[], height: number): number {
  let at = 0;
  spans.forEach((s, i) => s.top <= height * LINE && (at = i));
  return at;
}

/** How much of each card is above the reading line, 0 to 1. */
export const readShare = (spans: Span[], height: number): number[] =>
  spans.map(({ top, bottom }) => (bottom <= top ? 0 : Math.min(1, Math.max(0, (height * LINE - top) / (bottom - top)))));

/** Whose end is on screen now. A card that a jump carried past the top was not read: its end was never there. */
export const endsSeen = (spans: Span[], height: number, inset: number): boolean[] => spans.map((s) => s.bottom <= height && s.bottom > inset + 8);

/** Where Space goes: one screen on, less two lines of overlap, but never past a question that is still waiting. */
export function screenOn(height: number, waiting: number[], inset: number): number {
  const step = Math.round(height * 0.86);
  const stop = waiting.find((top) => top > inset + 8 && top - inset <= step);
  return stop === undefined ? step : Math.round(stop - inset);
}

/** A card's length for the reading line: text as it is, code and drawings at a flat rate (they are looked at, not read). */
export const lengthOf = (c: { q: string; a: string }): number =>
  Math.max(60, (c.q + c.a).replace(/```[\s\S]*?```|<svg[\s\S]*?<\/svg>/g, "x".repeat(120)).replace(/<details[\s\S]*?<\/details>/g, "").length);
