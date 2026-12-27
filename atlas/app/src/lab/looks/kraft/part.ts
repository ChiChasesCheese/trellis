import type { Look } from "../../kernel/protocol";

export default {
  id: "kraft",
  order: 20,
  name: { zh: "牛皮纸", en: "Kraft" },
  why: { zh: "翻旧了的卷宗：宋体、大字、宽行距，底色不刺眼。一屏内容最少。", en: "A file thumbed for years: a book face, large and loose, on a ground that never glares. Least on a screen." },
  load: () => import("./kraft.css"),
} satisfies Look;
