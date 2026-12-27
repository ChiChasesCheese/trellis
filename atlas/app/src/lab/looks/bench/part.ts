import type { Look } from "../../kernel/protocol";

export default {
  id: "bench",
  order: 90,
  name: { zh: "工作台", en: "Bench" },
  why: { zh: "工具的样子：黑体、冷灰底，分界线是一把刻度尺。", en: "A tool: plain sans on cool grey, with a graduated rule for its lines." },
  load: () => import("./bench.css"),
} satisfies Look;
