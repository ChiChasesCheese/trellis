import type { Part } from "../../kernel/protocol";

export default {
  id: "plain",
  slot: "home",
  order: 90,
  name: { zh: "清单", en: "List" },
  why: { zh: "只有学科清单，最快。", en: "Just the subjects. Fastest." },
  load: () => import("./index"),
} satisfies Part<"home">;
