import { langTag } from "../../../context";
import { ownCards } from "../../../cards";
import { summaryOf, type TNode } from "../../../tree";
import { useL } from "../../kernel/hooks";
import { hrefOf } from "../../kernel/place";
import type { World } from "../../kernel/protocol";
import { firstReadable, weakestFirst } from "../../kernel/trail";
import { Key } from "../../ui/Key";
import type { Asking, Posture } from "./posture";
import { Title } from "../../ui/Title";
import { useReasons } from "./Section";

export const LeafLink = ({ world, to }: { world: World; to: TNode }) => {
  const at = firstReadable(world.trail, to);
  return at ? <a lang={langTag(world.doc.lang)} href={hrefOf({ at: "card", domain: world.id, node: at.id, card: null })}><Title of={to.title} /></a> : <span lang={langTag(world.doc.lang)}><Title of={to.title} /></span>;
};

interface Props {
  world: World;
  node: TNode;
  minutes: number;
  items: { id: string; name: string; posture: Posture }[];
  asking: Asking;
  setAsking: (a: Asking) => void;
  onJump: (id: string) => void;
}

/** What this leaf is about, what it rests on, how long it takes, and which cards will ask first. */
export function Opening({ world, node, minutes, items, asking, setAsking, onJump }: Props) {
  const l = useL();
  const why = useReasons();
  const base = weakestFirst(world.tree, node.requires);
  const about = summaryOf(node);
  const n = ownCards(node);
  const ways: [Asking, string][] = [["some", l("只问该问的", "Ask where it helps")], ["all", l("每张都先问", "Ask every time")], ["none", l("直接看答案", "Show all answers")]];
  return (
    <header class="chapter-open">
      <h1 lang={langTag(world.doc.lang)}><Title of={node.title} /></h1>
      {about && <p class="chapter-about" lang={langTag(world.doc.lang)}>{about}</p>}
      <p class="chapter-facts">
        {l(`${n} 张卡，大约读 ${minutes} 分钟。`, `${n} ${n === 1 ? "card" : "cards"}, about ${minutes} min to read.`)}
        {base.length > 0 && <> {l("先懂：", "Rests on: ")}{base.map((b, i) => <span key={b.id}>{i > 0 && l("、", ", ")}<LeafLink world={world} to={b} /></span>)}</>}
      </p>
      {items.length > 1 && (
        <nav aria-label={l("这一章的卡片", "Cards in this chapter")}>
          <ol class={`chapter-toc${items.length > 8 ? " chapter-toc--long" : ""}`}>
            {items.map((x) => (
              <li key={x.id}>
                <a href={hrefOf({ at: "card", domain: world.id, node: node.id, card: x.id })} onClick={() => onJump(x.id)} lang={langTag(world.doc.lang)}><Title of={x.name} /></a>
                {x.posture.kind !== "tell" && <span class={`chapter-why chapter-why--${x.posture.kind}`}>{why[x.posture.why]}</span>}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <fieldset class="chapter-ways">
        <legend class="sr">{l("怎么显示答案", "How answers are shown")}</legend>
        {ways.map(([id, name]) => (
          <label key={id}><input type="radio" name="chapter-ways" checked={asking === id} onChange={() => setAsking(id)} /><span>{name}{id === "none" && <Key of="shift+e" />}</span></label>
        ))}
      </fieldset>
    </header>
  );
}
