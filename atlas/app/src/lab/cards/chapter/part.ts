import type { Part } from "../../kernel/protocol";

export default {
  id: "chapter",
  slot: "card",
  order: 10,
  name: { zh: "一章", en: "Chapter" },
  why: { zh: "整组卡片连成一篇，适合第一次读。只在值得的地方先问你；想逐张自测，用单页更快。", en: "The whole leaf as one text, for a first read. It asks you only where it pays; to drill card by card, One page is quicker." },
  load: () => import("./index"),
} satisfies Part<"card">;
