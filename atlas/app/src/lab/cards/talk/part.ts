import type { Part } from "../../kernel/protocol";

export default {
  id: "talk",
  slot: "card",
  order: 30,
  name: { zh: "说一遍", en: "Out loud" },
  why: { zh: "像面试一样逐题开口讲，看着节奏，讲完对答案，和上次比。要出声，不录音；还没读过的内容先别用它。", en: "Answer each question out loud as in an interview, with a pace to follow, then compare with last time. You have to speak; nothing is recorded. Not for material you have not read." },
  load: () => import("./index"),
} satisfies Part<"card">;
