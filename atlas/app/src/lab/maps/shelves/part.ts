import type { Part } from "../../kernel/protocol";

export default {
  id: "shelves",
  slot: "map",
  order: 10,
  name: { zh: "图版", en: "Plate" },
  why: {
    zh: "所有学科和每一张卡都在同一张图上，位置固定，一路放大到卡片名。看不出跨学科的联系；完整的图约需下载 570 KB。",
    en: "Every subject and every card on one sheet, in fixed places, from the whole down to card names. Shows no links across subjects; the full sheet is about 570 KB of data.",
  },
  load: () => import("./index"),
} satisfies Part<"map">;
