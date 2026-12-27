import type { Lang } from "../../contract";
import { langTag } from "../../context";
import { useKernel, useL } from "../kernel/hooks";
import { hrefOf } from "../kernel/place";
import { ancestors } from "../../tree";
import { SyncButton } from "../sync/Sync";
import { MusicButton } from "../music/Music";
import { Key } from "../ui/Key";
import type { Layer } from "./Overlays";
import type { StageProps } from "./Stages";
import { Subject } from "./Subject";
import "./Bar.css";

interface Props extends StageProps {
  onLang: (l: Lang) => void;
  onTheme: () => void;
  layer: Layer;
  setLayer: (l: Layer) => void;
}

/** One line: where you are, which way you are looking at it, and what you can reach. */
export function Bar({ atlas, place, world, going, onLang, onTheme, layer, setLayer }: Props) {
  const l = useL();
  const { commands } = useKernel();
  const node = "node" in place && place.node && world ? world.tree.byId.get(place.node) : null;
  const up = node && world ? ancestors(world.tree, node.id).reverse() : [];
  const inside = place.at === "map" || place.at === "card";
  const toggle = (x: NonNullable<Layer>) => setLayer(layer === x ? null : x);
  const content = langTag(world?.doc.lang);
  return (
    <header class="bar">
      <nav class="path" aria-label={l("位置", "Location")}>
        <a class="path-home" href="#/" aria-current={place.at === "home" ? "page" : undefined}>{atlas.site.title}</a>
        <a class="path-all" href={hrefOf({ at: "map", domain: null, node: null })} aria-current={place.at === "map" && !place.domain ? "page" : undefined}>{l("全部学科", "All subjects")}</a>
        {inside && place.domain && <Subject atlas={atlas} id={place.domain} world={world} />}
        {up.map((n) => (
          <a key={n.id} class="path-mid" lang={content} title={n.title} href={hrefOf({ at: "map", domain: world!.id, node: n.id })}>{n.title}</a>
        ))}
        {node && <span class="path-here" lang={content} title={node.title} aria-current="location">{node.title}</span>}
        {place.at === "making" && <span class="path-here">{l("怎么做出来的", "How it is made")}</span>}
      </nav>
      {inside && (
        <div class="flip" role="group" aria-label={l("看地图还是读卡片", "Look at the map or read")}>
          <button aria-pressed={place.at === "map"} onClick={() => place.at === "card" && going.go({ do: "flip" })}>{l("地图", "Map")}</button>
          <button aria-pressed={place.at === "card"} aria-disabled={place.at === "map" && going.peek({ do: "flip" }).at === "map"} onClick={() => place.at === "map" && going.go({ do: "flip" })}>{l("卡片", "Card")}</button>
          <Key of="m" />
        </div>
      )}
      <div class="bar-tools">
        <SyncButton open={layer === "sync"} onOpen={() => toggle("sync")} />
        <button class="btn btn--find" onClick={() => setLayer("palette")}>{l("搜索", "Search")}<Key of="mod+k" /></button>
        <button class="btn btn--late" aria-expanded={layer === "parts"} onClick={() => toggle("parts")}>{l("换一种", "Change")}<Key of="x" /></button>
        <MusicButton open={layer === "music"} onOpen={() => toggle("music")} />
        <button class="btn btn--late" onClick={() => onLang(atlas.lang === "en" ? "zh" : "en")} lang={atlas.lang === "en" ? "zh-CN" : "en"}>{atlas.lang === "en" ? "中文" : "EN"}</button>
        <button class="btn btn--late" onClick={onTheme} aria-label={commands.find("theme")?.name[atlas.lang] ?? l("深色 / 浅色", "Dark / light")}>◐</button>
        <button class="btn btn--late btn--keys" aria-expanded={layer === "keys"} onClick={() => toggle("keys")} aria-label={l("快捷键一览", "Keyboard shortcuts")}>?</button>
        <button class="btn btn--more" aria-expanded={layer === "more"} onClick={() => toggle("more")}>{l("更多", "More")}</button>
      </div>
    </header>
  );
}
