import type { Look } from "../../kernel/protocol";

export default {
  id: "proof",
  order: 10,
  name: { zh: "校样", en: "Proof" },
  why: { zh: "付印前的样张：黑白最分明，字最紧，一屏最多。看久了比另外两种亮。", en: "The page before it goes to press: hardest contrast, tightest setting, most on a screen. Brighter than the other two over an hour." },
  load: () => import("./proof.css"),
} satisfies Look;
