import type { Lang } from "../../contract";
import type { Command } from "../kernel/commands";
import type { Journal } from "../kernel/journal";
import { hrefOf, type Move, type Place } from "../kernel/place";
import type { CardHandle, MapHandle, Words, World } from "../kernel/protocol";
import { turnOf } from "../kernel/route";
import { firstReadable } from "../kernel/trail";
import { player } from "../music/player";
import { HERE } from "../music/tracks";
import type { Layer } from "./Overlays";

interface Deps {
  place: Place;
  go: (m: Move, quiet?: boolean) => void;
  world: World | null;
  map: { current: MapHandle | null };
  card: { current: CardHandle | null };
  layer: Layer;
  setLayer: (l: Layer) => void;
  journal: Journal;
  toast: (text: string, undo?: boolean) => void;
  lang: Lang;
  toggleTheme: () => void;
  chooseLang: (l: Lang) => void;
}
const w = (zh: string, en: string): Words => ({ zh, en });
const onMap = (p: Place) => p.at === "map";
const onCard = (p: Place) => p.at === "card";
const both = (p: Place) => onMap(p) || onCard(p);

/** What the shell itself can do, whatever the parts. A key means the same thing in both focuses. */
export function baseCommands({ place, go, world, map, card, layer, setLayer, journal, toast, lang, toggleTheme, chooseLang }: Deps): Command[] {
  const at = place.at === "map" || place.at === "card" ? place : null;
  const say = (x: Words) => x[lang];
  const read = (node: string, c: string | null = null, quiet = false) => at?.domain && go({ do: "read", domain: at.domain, node, card: c }, quiet);

  const walk = (dir: 1 | -1) => () => {
    if (!world || !at) return false;
    if (at.at === "map") {
      const i = at.node ? world.trail.findIndex((n) => n.id === at.node) : -1;
      const to = world.trail[i < 0 ? 0 : i + dir];
      return to ? void go({ do: "map", domain: world.id, node: to.id }, true) : undefined;
    }
    if (card.current?.walk?.(dir)) return;
    const cards = world.cards(at.node!);
    if (!Array.isArray(cards) || !cards.length) return;
    const i = Math.max(0, cards.findIndex((c) => c.id === at.card));
    const to = cards[i + dir];
    if (to) return void read(at.node!, to.id, true);
    leaf(dir)();
  };
  const leaf = (dir: 1 | -1) => () => {
    if (!world || !at) return;
    const t = turnOf(world, at.node ?? "", journal.get());
    const to = dir === 1 ? (t.next ?? (at.node ? null : world.trail[0])) : t.prev;
    if (!to) return toast(say(dir === 1 ? w("这是最后一组了。", "This is the last leaf.") : w("这是第一组。", "This is the first leaf.")));
    at.at === "map" ? go({ do: "map", domain: world.id, node: to.id }, true) : read(to.id);
  };
  const nth = (i: number) => () => {
    const node = at?.node && world ? world.tree.byId.get(at.node) : null;
    const hit = node && firstReadable(world!.trail, node);
    const c = hit && world!.names(hit.id)?.[i];
    return c ? void read(hit.id, c.id, at!.at === "card") : false;
  };
  const arrow = (dir: "up" | "down" | "left" | "right", pan: boolean) => () => map.current?.arrow?.(dir, pan) ?? false;

  return [
    { id: "palette", group: "go", name: w("搜索或执行命令", "Search or run a command"), keys: ["mod+k", "/"], run: () => setLayer(layer === "palette" ? null : "palette") },
    { id: "keys", group: "view", name: w("快捷键一览", "Keyboard shortcuts"), keys: ["?"], run: () => setLayer(layer === "keys" ? null : "keys") },
    ...(HERE.length
      ? [
          { id: "music", group: "view" as const, name: w("音乐", "Music"), keys: ["v"], run: () => setLayer(layer === "music" ? null : "music") },
          { id: "music-play", group: "view" as const, name: w("播放或暂停音乐", "Play or pause the music"), keys: ["shift+v"], run: () => player.press(HERE.find((t) => t.id === player.get().track) ?? HERE[0]!) },
        ]
      : []),
    { id: "sync", group: "go", name: w("把标过的卡同步到 Anki", "Send what you marked to Anki"), keys: ["g a"], run: () => setLayer(layer === "sync" ? null : "sync") },
    { id: "parts", group: "view", name: w("换方向、换模块", "Change direction or parts"), keys: ["x"], run: () => setLayer(layer === "parts" ? null : "parts") },
    { id: "out", group: "go", name: w("退一层", "One level out"), keys: ["escape"], run: () => (layer ? setLayer(null) : place.at === "home" ? false : go({ do: "out" })) },
    { id: "flip", group: "go", name: w("地图 ⇄ 卡片", "Map ⇄ card"), keys: ["m"], when: both, run: () => go({ do: "flip" }) },
    { id: "prev", group: "read", name: w("上一张", "Previous"), keys: ["j"], when: both, run: walk(-1) },
    { id: "next", group: "read", name: w("下一张", "Next"), keys: ["k"], when: both, run: walk(1) },
    { id: "next-leaf", group: "read", name: w("下一组", "Next leaf"), keys: ["]"], when: both, run: leaf(1) },
    { id: "prev-leaf", group: "read", name: w("上一组", "Previous leaf"), keys: ["["], when: both, run: leaf(-1) },
    { id: "reveal", group: "read", name: w("看答案，再按向下翻", "Show the answer, then scroll"), keys: ["space"], when: onCard, run: () => card.current?.reveal() ?? false },
    { id: "open", group: "map", name: w("读这一组", "Read this leaf"), keys: ["enter"], when: (p) => onMap(p) && !!(p as { node: string | null }).node, run: () => go({ do: "flip" }) },
    { id: "prereqs", group: "read", name: w("先修与后续", "What it rests on and unlocks"), keys: ["p"], when: (p) => both(p) && !!(p as { node: string | null }).node, run: () => setLayer(layer === "links" ? null : "links") },
    ...Array.from({ length: 9 }, (_, i): Command => ({ id: `card-${i + 1}`, group: "read", name: w(`第 ${i + 1} 张`, `Card ${i + 1}`), keys: [String(i + 1)], quiet: true, when: (p) => both(p) && !!(p as { node: string | null }).node, run: nth(i) })),
    { id: "zoom-in", group: "map", name: w("放大", "Zoom in"), keys: ["+", "="], when: onMap, run: () => map.current?.zoom?.(1) },
    { id: "zoom-out", group: "map", name: w("缩小", "Zoom out"), keys: ["-"], when: onMap, run: () => map.current?.zoom?.(-1) },
    { id: "fit", group: "map", name: w("看全图", "Fit the whole map"), keys: ["0"], when: onMap, run: () => map.current?.fit?.() },
    ...(["up", "down", "left", "right"] as const).flatMap((d): Command[] => [
      { id: `arrow-${d}`, group: "map", name: w("在地图上走", "Walk the map"), keys: [`arrow${d}`], quiet: true, when: onMap, run: arrow(d, false) },
      { id: `pan-${d}`, group: "map", name: w("平移地图", "Pan the map"), keys: [`shift+arrow${d}`], quiet: true, when: onMap, run: arrow(d, true) },
    ]),
    {
      id: "mark", group: "local", name: w("收藏这张卡", "Bookmark this card"), keys: ["b"], when: onCard,
      run: () => {
        if (!world || at?.at !== "card") return;
        const list = world.names(at.node);
        const c = list?.find((x) => x.id === at.card) ?? list?.[0];
        if (!c) return;
        const had = !!journal.get().marks[c.id];
        journal.mark(c.id, { domain: world.id, node: at.node, label: c.label ?? c.id }, "mark");
        toast(say(had ? w("已取消收藏", "Bookmark removed") : w("已收藏", "Bookmarked")), true);
      },
    },
    { id: "link", group: "local", name: w("复制链接", "Copy link"), keys: ["c"], when: both, run: () => void navigator.clipboard?.writeText(location.href.split("#")[0] + hrefOf(place)).then(() => toast(say(w("链接已复制", "Link copied"))), () => toast(say(w("浏览器不允许复制", "The browser refused to copy")))) },
    { id: "undo", group: "local", name: w("撤销", "Undo"), keys: ["mod+z"], run: () => (journal.undo() === null ? false : toast(say(w("已撤销", "Undone")))) },
    { id: "theme", group: "view", name: w("深色 / 浅色", "Dark / light"), keys: ["shift+t"], run: toggleTheme },
    { id: "lang", group: "view", name: w("界面换成 English", "Switch the interface to 中文"), run: () => chooseLang(lang === "en" ? "zh" : "en") },
    { id: "home", group: "go", name: w("首页", "Home"), keys: ["g h"], run: () => go({ do: "home" }) },
    { id: "subjects", group: "go", name: w("所有学科", "All subjects"), keys: ["g s"], run: () => go({ do: "map" }) },
    { id: "making", group: "go", name: w("怎么做出来的", "How it is made"), keys: ["g w"], run: () => go({ do: "making" }) },
  ];
}
