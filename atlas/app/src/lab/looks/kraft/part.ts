import type { Look } from "../../kernel/protocol";

export default {
  id: "kraft",
  order: 20,
  name: { zh: "卡纸", en: "Card stock" },
  why: { zh: "灰卡纸做的索引卡：标题是黑体，正文是大字、宽行距的宋体，底色不刺眼。一屏内容最少。", en: "Index cards on grey board: titles in a heavy sans, prose in a book face, large and loose, on a ground that never glares. Least on a screen." },
  load: () => import("./kraft.css"),
} satisfies Look;
