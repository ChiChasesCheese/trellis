import type { Part } from "../../kernel/protocol";

let able: boolean | null = null;
/** Asked once: a test context is given back at once, because browsers allow only a few. */
function webgl2(): boolean {
  if (able !== null) return able;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    able = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    able = false;
  }
  return able;
}

export default {
  id: "stacks",
  slot: "map",
  order: 20,
  name: { zh: "卡片桌", en: "Card table" },
  why: {
    zh: "每张卡是一张纸，一摞有多高就有多少张，一眼看出哪里厚、哪里学过。要显卡，第一次多下载约 155 KB；大学科要先放大才看得到每一摞的名字。",
    en: "Every card is a sheet and a stack is as high as its number of cards, so you see what is thick and what is studied. Needs a GPU and about 155 KB more on the first visit; in a large subject you zoom in before every stack shows its name.",
  },
  load: () => import("./index"),
  works: webgl2,
  fallback: "outline",
} satisfies Part<"map">;
