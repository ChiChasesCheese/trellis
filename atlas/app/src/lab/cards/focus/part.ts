import type { Part } from "../../kernel/protocol";

export default {
  id: "focus",
  slot: "card",
  order: 20,
  name: { zh: "单页", en: "One page" },
  why: { zh: "一次一张：左页是问题，右页留白，想好了再翻开。适合重读和快速自测；第一次读会觉得断断续续。", en: "One card at a time: the question on the left, a blank page on the right until you are ready. For re-reading and quick drills; choppy for a first read." },
  load: () => import("./index"),
} satisfies Part<"card">;
