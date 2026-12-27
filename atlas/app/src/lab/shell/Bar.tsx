import type { Lang } from "../../contract";
import { useL } from "../kernel/hooks";
import { hrefOf } from "../kernel/place";
import { ancestors } from "../../tree";
import { Key } from "../ui/Key";
import type { Layer } from "./Overlays";
import type { StageProps } from "./Stages";

/** One line: where you are, and the four things you can always do. */
export function Bar({ atlas, place, world, going, onLang, onTheme, layer, setLayer }: StageProps & { onLang: (l: Lang) => void; onTheme: () => void; layer: Layer; setLayer: (l: Layer) => void }) {
  const l = useL();
  const node = "node" in place && place.node && world ? world.tree.byId.get(place.node) : null;
  const path = node && world ? [...ancestors(world.tree, node.id).reverse(), node] : [];
  return (
    <header class="bar">
      <nav aria-label={l("位置", "Location")}>
        <a href="#/">{atlas.site.title}</a>
        {(place.at === "map" || place.at === "card") && <a href={hrefOf({ at: "map", domain: null, node: null })}>{l("学科", "Subjects")}</a>}
        {world && <a href={hrefOf({ at: "map", domain: world.id, node: null })}>{world.title}</a>}
        {path.map((n) => (
          <a key={n.id} href={hrefOf({ at: "map", domain: world!.id, node: n.id })} aria-current={n === node ? "location" : undefined}>{n.title}</a>
        ))}
      </nav>
      <div class="bar-tools">
        {(place.at === "map" || place.at === "card") && (
          <button class="btn" onClick={() => going.go({ do: "flip" })}>{place.at === "card" ? l("地图", "Map") : l("阅读", "Read")}<Key of="m" /></button>
        )}
        <button class="btn" onClick={() => setLayer("palette")}>{l("搜索", "Search")}<Key of="mod+k" /></button>
        <button class="btn" aria-expanded={layer === "parts"} onClick={() => setLayer(layer === "parts" ? null : "parts")}>{l("换模块", "Parts")}<Key of="x" /></button>
        <button class="btn" onClick={() => onLang(atlas.lang === "en" ? "zh" : "en")}>{atlas.lang === "en" ? "中文" : "EN"}</button>
        <button class="btn" onClick={onTheme} aria-label={l("切换深浅色", "Switch dark or light")}>◐</button>
        <button class="btn" onClick={() => setLayer(layer === "keys" ? null : "keys")} aria-label={l("快捷键", "Shortcuts")}>?</button>
      </div>
    </header>
  );
}
