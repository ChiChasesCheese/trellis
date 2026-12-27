import type { Part } from "../../kernel/protocol";

export default {
  id: "locator",
  slot: "companion",
  order: 20,
  name: { zh: "小图版", en: "Locator" },
  why: {
    zh: "旁边一张这一支的小图：你在哪、从哪来、下一组是什么。只画位置，不列卡名；要看目录请用别的。",
    en: "A small picture of this branch beside the text: where you are, where you came from, what is next. It draws places and lists no card names; for contents pick another.",
  },
  load: () => import("./index"),
} satisfies Part<"companion">;
