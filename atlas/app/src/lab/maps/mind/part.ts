import type { Part } from "../../kernel/protocol";

export default {
  id: "mind",
  slot: "map",
  order: 30,
  name: { zh: "思维导图", en: "Mind map" },
  why: {
    zh: "按分支想问题：一枝一枝展开，方向键就能走完。同一时间只看得清展开的部分，全局大小感不如图版。",
    en: "For thinking in branches: unfold one at a time, all of it from the arrow keys. You see only what is unfolded, so it gives less sense of the whole than the plate.",
  },
  load: () => import("./index"),
} satisfies Part<"map">;
