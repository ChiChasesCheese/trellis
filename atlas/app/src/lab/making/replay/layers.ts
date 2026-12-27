/** The three things on top of each other in the replay, and what Esc does to the top one. */
export const LAYERS = ["panel", "card", "map"] as const;
export type Layer = (typeof LAYERS)[number];
export const under = (top: Layer): Layer => LAYERS[Math.min(LAYERS.indexOf(top) + 1, LAYERS.length - 1)]!;
