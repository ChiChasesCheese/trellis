import { useEffect, useMemo, useState } from "preact/hooks";
import { langTag } from "../../../context";
import type { TNode } from "../../../tree";
import { useL } from "../../kernel/hooks";
import type { CompanionProps } from "../../kernel/protocol";
import { around } from "../../kernel/trail";
import { Key } from "../../ui/Key";
import { layMini, leavesOf, windowed } from "./layout";
import { Picture } from "./Picture";
import { useWalked } from "./useWalked";
import "./locator.css";

const WIDTH = 184;
/** header, the words above and under the picture, and air */
const WORDS = 330;
const plain = (n: TNode) => n.title.replace(/`/g, "");

/** Where am I, the way I came, what is next: a corner of the plate beside the text, or one line under it. */
export default function Locator({ world, node, cards, current, onRead, onMap }: CompanionProps) {
  const l = useL();
  const tall = useHeight();
  const walked = useWalked(world.id, node.id);
  const [over, setOver] = useState<TNode | null>(null);
  const mini = useMemo(() => layMini(world.tree, node, WIDTH, Math.max(120, Math.min(520, tall - WORDS))), [world.tree, node, tall]);
  const all = useMemo(() => leavesOf(mini.of), [mini]);
  const next = around(world.trail, node.id).next;
  const at = Math.max(0, cards?.findIndex((c) => c.id === current) ?? 0);
  const lang = langTag(world.doc.lang);
  const nth = all.indexOf(node);
  const place = l(`第 ${nth + 1} 组，共 ${all.length} 组`, `Leaf ${nth + 1} of ${all.length}`);
  useEffect(() => setOver(null), [node.id]);
  const go = (n: TNode, card: number | null) => onRead(n.id, card === null ? null : (world.names(n.id)?.[card]?.id ?? null));
  return (
    <aside class="locator" aria-label={l("你在哪里", "Where you are")}>
      <div class="locator-side">
        <button class="locator-map" onClick={onMap}>
          <span lang={lang}>{plain(mini.of)}</span>
          <small>{l("回到地图", "Back to the map")}<Key of="m" /></small>
        </button>
        <Picture world={world} mini={mini} width={WIDTH + 6} node={node} at={at} next={next} walked={walked} over={over?.id ?? null} onOver={setOver} onGo={go} />
        <p class="locator-name">{over && over !== node ? <span lang={lang}>{plain(over)}</span> : place}</p>
        {next && (
          <button class="locator-on" onClick={() => onRead(next.id)}>
            <small>{l("下一组", "Next")}<Key of="]" /></small>
            <span lang={lang}>{plain(next)}</span>
          </button>
        )}
      </div>
      <div class="locator-strip">
        <button onClick={onMap} aria-label={l(`${plain(mini.of)}，${place}，回到地图`, `${plain(mini.of)}, ${place}, back to the map`)}>
          <span>{nth + 1}/{all.length}</span>
          <span class="locator-ticks">
            {windowed(all, nth, 48).map((n) => <i key={n.id} class={n === node ? "is-here" : n === next ? "is-next" : walked.includes(n.id) ? "is-was" : ""} />)}
          </span>
        </button>
        {next && <button onClick={() => onRead(next.id)} aria-label={l(`下一组：${plain(next)}`, `Next: ${plain(next)}`)}><span lang={lang}>{plain(next)}</span><b aria-hidden="true">›</b></button>}
      </div>
    </aside>
  );
}

function useHeight(): number {
  const [h, set] = useState(innerHeight);
  useEffect(() => {
    const on = () => set(innerHeight);
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, []);
  return h;
}
