import type { Part } from "../../kernel/protocol";

export default {
  id: "outline",
  slot: "map",
  order: 90,
  name: { zh: "大纲", en: "Outline" },
  why: { zh: "纯文字树，读屏和小屏最可靠；看不出整体形状。", en: "A text tree: the most reliable with a screen reader or a small screen. Shows no overall shape." },
  load: () => import("./index"),
} satisfies Part<"map">;
