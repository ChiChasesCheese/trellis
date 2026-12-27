import type { Part } from "../../kernel/protocol";

export default {
  id: "rail",
  slot: "companion",
  order: 10,
  name: { zh: "边栏", en: "Rail" },
  why: { zh: "一眼看到：这一组读到第几张、同一支里前后是什么、还剩多久。占掉左边一条；窄屏上收成底部一行。", en: "Which card of this leaf, what lies around it in the branch, and how much is left. Takes a strip on the left; on a narrow screen, one line at the bottom." },
  load: () => import("./index"),
} satisfies Part<"companion">;
