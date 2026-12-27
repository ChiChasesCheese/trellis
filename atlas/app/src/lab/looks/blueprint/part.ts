import type { Look } from "../../kernel/protocol";

export default {
  id: "blueprint",
  order: 30,
  name: { zh: "蓝图", en: "Blueprint" },
  why: { zh: "工程图纸：标题用制图标准的仿宋，深色时是真正的晒图蓝。没有仿宋字体的设备上标题会退成黑体。", en: "An engineering drawing: headings in the lettering Chinese drawing standards ask for, on true cyanotype blue in the dark. Devices without FangSong fall back to a plain face." },
  load: () => import("./blueprint.css"),
} satisfies Look;
