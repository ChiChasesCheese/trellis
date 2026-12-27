import type { Command } from "../../kernel/commands";
import type { Move, Place } from "../../kernel/place";
import type { CardHandle, MapHandle, Words, World } from "../../kernel/protocol";
import { around } from "../../kernel/trail";

export interface Reach {
  place: Place;
  world: World | null;
  go: (m: Move) => void;
  map: () => MapHandle | null;
  card: () => CardHandle | null;
}
const w = (zh: string, en: string): Words => ({ zh, en });
const onMap = (p: Place) => p.at === "map";
const onCard = (p: Place) => p.at === "card";
const inside = (p: Place) => onMap(p) || onCard(p);
const hasNode = (p: Place) => (p.at === "map" || p.at === "card") && p.node !== null;

/** What this small shell can do by itself; whatever a part adds joins it while that part is on screen. */
export function benchCommands({ place, world, go, map, card }: Reach): Command[] {
  const node = "node" in place ? place.node : null;
  const leaf = (dir: 1 | -1) => () => {
    if (!world) return;
    const { prev, next } = around(world.trail, node ?? "");
    const to = dir === 1 ? (node ? next : world.trail[0]) : prev;
    if (to) go(place.at === "card" ? { do: "read", domain: world.id, node: to.id } : { do: "map", domain: world.id, node: to.id });
  };
  const walk = (dir: 1 | -1) => () => {
    if (!world || place.at !== "card") return leaf(dir)();
    const cards = world.cards(place.node);
    if (!Array.isArray(cards)) return;
    const to = cards[Math.max(0, cards.findIndex((c) => c.id === place.card)) + dir];
    if (to) go({ do: "read", domain: world.id, node: place.node, card: to.id });
    else leaf(dir)();
  };
  return [
    { id: "flip", group: "go", name: w("地图和卡片互换", "Map or card"), keys: ["m"], when: inside, run: () => go({ do: "flip" }) },
    { id: "out", group: "go", name: w("退一层", "One level out"), keys: ["escape"], when: inside, run: () => go({ do: "out" }) },
    { id: "next", group: "read", name: w("下一个", "Next"), keys: ["j"], when: inside, run: walk(1) },
    { id: "prev", group: "read", name: w("上一个", "Previous"), keys: ["k"], when: inside, run: walk(-1) },
    { id: "next-leaf", group: "read", name: w("下一组", "Next leaf"), keys: ["]"], when: inside, run: leaf(1) },
    { id: "prev-leaf", group: "read", name: w("上一组", "Previous leaf"), keys: ["["], when: inside, run: leaf(-1) },
    { id: "open", group: "map", name: w("读这一组", "Read this leaf"), keys: ["enter"], when: (p) => onMap(p) && hasNode(p), run: () => go({ do: "flip" }) },
    { id: "reveal", group: "read", name: w("看答案", "Show the answer"), keys: ["space"], when: onCard, run: () => card()?.reveal() ?? false },
    { id: "zoom-in", group: "map", name: w("放大", "Zoom in"), keys: ["+", "="], quiet: true, when: onMap, run: () => map()?.zoom?.(1) },
    { id: "zoom-out", group: "map", name: w("缩小", "Zoom out"), keys: ["-"], quiet: true, when: onMap, run: () => map()?.zoom?.(-1) },
    { id: "fit", group: "map", name: w("看全图", "Fit the map"), keys: ["0"], quiet: true, when: onMap, run: () => map()?.fit?.() },
    ...(["up", "down", "left", "right"] as const).map(
      (d): Command => ({ id: `arrow-${d}`, group: "map", name: w("在地图上走", "Walk the map"), keys: [`arrow${d}`], quiet: true, when: onMap, run: () => map()?.arrow?.(d, false) ?? false }),
    ),
  ];
}
