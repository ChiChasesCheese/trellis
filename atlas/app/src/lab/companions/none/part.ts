import type { Part } from "../../kernel/protocol";

export default {
  id: "none",
  slot: "companion",
  order: 90,
  name: { zh: "不要", en: "None" },
  why: { zh: "页面最干净。", en: "The cleanest page." },
  load: () => import("./index"),
} satisfies Part<"companion">;
