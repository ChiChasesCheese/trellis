import type { Direction } from "./kernel/recipe";

/** Combinations with a point of view. The first is what a new visitor gets. */
export const directions: Direction[] = [
  {
    id: "study",
    name: { zh: "书房", en: "Study" },
    why: { zh: "一组卡片连成一章来读，地图是一整张印刷图。白底黑字，适合长时间读。", en: "A leaf reads as one chapter; the map is a printed plate. Black on white, for long reading." },
    recipe: { home: "desk", map: "shelves", card: "chapter", companion: "rail", look: "proof" },
  },
  {
    id: "table",
    name: { zh: "卡台", en: "Card table" },
    why: { zh: "每张卡都是桌上的一张纸，拿起一张专心看。最有手感，地图加载稍慢。", en: "Every card is a sheet on a table; pick one up and give it your attention. The most tactile, and the slowest map to load." },
    recipe: { home: "desk", map: "stacks", card: "focus", companion: "none", look: "kraft" },
  },
  {
    id: "drawing",
    name: { zh: "脑图", en: "Mind map" },
    why: { zh: "从脑图的分支走进去读，旁边一直有小地图。适合先想清结构的人。", en: "Walk in along the branches and keep a small map beside the text. For people who want the structure first." },
    recipe: { home: "desk", map: "mind", card: "chapter", companion: "locator", look: "blueprint" },
  },
  {
    id: "rehearsal",
    name: { zh: "模拟面试", en: "Rehearsal" },
    why: { zh: "看到问题就开口，讲完对答案，和上几次比。面试前一周用。", en: "Answer aloud, check, compare with last time. For the week before an interview." },
    recipe: { home: "desk", map: "shelves", card: "talk", companion: "none", look: "bench" },
  },
  {
    id: "base",
    name: { zh: "基线", en: "Baseline" },
    why: { zh: "每个位置最朴素的版本，用来对照。", en: "The plainest part everywhere, to compare against." },
    recipe: { home: "plain", map: "outline", card: "single", companion: "none", look: "bench" },
  },
];
