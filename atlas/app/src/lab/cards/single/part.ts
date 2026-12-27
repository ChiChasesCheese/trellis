import type { Part } from "../../kernel/protocol";

export default {
  id: "single",
  slot: "card",
  order: 90,
  name: { zh: "单卡", en: "One card" },
  why: { zh: "一次一张，适合重读。", en: "One at a time, for a second reading." },
  load: () => import("./index"),
} satisfies Part<"card">;
