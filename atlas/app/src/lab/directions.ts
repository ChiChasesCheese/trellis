import type { Direction } from "./kernel/recipe";

/** Combinations with a point of view. The first is what a new visitor gets. */
export const directions: Direction[] = [
  { id: "base", name: { zh: "基线", en: "Baseline" }, why: { zh: "每个槽位最朴素的版本，用来对照。", en: "The plainest part in every slot, to compare against." }, recipe: { home: "plain", map: "outline", card: "single", companion: "none", look: "bench" } },
];
