import type { Part } from "../../kernel/protocol";

export default {
  id: "desk",
  slot: "home",
  order: 10,
  name: { zh: "书桌", en: "Desk" },
  why: { zh: "回到上次停下的地方，或按 20、40、60 分钟排一条路线。要先读一两个学科的目录，比清单慢一点。", en: "Pick up where you stopped, or get a route for 20, 40 or 60 minutes. It reads one or two subjects first, so it is a little slower than the list." },
  load: () => import("./index"),
} satisfies Part<"home">;
