import { langTag } from "../../../context";
import { ownCards } from "../../../cards";
import { summaryOf, type TNode } from "../../../tree";
import { useL } from "../../kernel/hooks";
import type { Grade } from "../../kernel/journal";
import { hrefOf } from "../../kernel/place";
import type { World } from "../../kernel/protocol";
import { minutesOf } from "../../kernel/trail";
import { Key } from "../../ui/Key";
import { Sheet, useGradeWords } from "../../ui/Progress";
import { LeafLink } from "./Opening";
import { Title } from "../../ui/Title";

interface Props {
  world: World;
  node: TNode;
  items: { id: string; name: string }[];
  /** since the leaf was opened */
  marks: Record<string, Grade>;
  next: TNode | null;
  onMap: () => void;
  onJump: (id: string) => void;
}

/** The page is over: say it back from the titles alone, then go on. */
export function Ending({ world, node, items, marks, next, onMap, onJump }: Props) {
  const l = useL();
  const words = useGradeWords();
  const lang = langTag(world.doc.lang);
  const unlocks = (node.required_by ?? []).map((id) => world.tree.byId.get(id)).filter((n): n is TNode => !!n && n.id !== next?.id).slice(0, 3);
  const body = next && world.cards(next.id);
  const n = next ? ownCards(next) : 0;
  const about = next && summaryOf(next);
  return (
    <footer class="chapter-end">
      <h2>{l("不看上文，讲一遍", "Now say it back")}</h2>
      <p>{items.length > 1 ? l("只看标题，每个说两三句。说不出来的，点回去再看。", "From the titles alone, two or three sentences each. Go back to any you cannot say.") : l("用自己的话说两三句。说不出来，再看一遍。", "Two or three sentences in your own words. If they do not come, read it again.")}</p>
      <ul class="chapter-back">
        {items.map((x) => (
          <li key={x.id}>
            <a lang={lang} href={hrefOf({ at: "card", domain: world.id, node: node.id, card: x.id })} onClick={() => onJump(x.id)}><Title of={x.name} /></a>
            {(marks[x.id] ?? 3) < 3 && <span class={`chapter-why is-${marks[x.id]}`}><Sheet g={marks[x.id]!} />{words[marks[x.id]!]}</span>}
          </li>
        ))}
      </ul>
      {next ? (
        <a class="chapter-next" href={hrefOf({ at: "card", domain: world.id, node: next.id, card: null })}>
          <span class="chapter-next-word">{l("下一组", "Next")}<Key of="]" /></span>
          <strong lang={lang}><Title of={next.title} /></strong>
          {about && <span class="chapter-next-about" lang={lang}>{about}</span>}
          <span class="chapter-next-word">{Array.isArray(body) && body.length ? l(`${n} 张卡，大约 ${minutesOf(body)} 分钟`, `${n} ${n === 1 ? "card" : "cards"}, about ${minutesOf(body)} min`) : l(`${n} 张卡`, `${n} ${n === 1 ? "card" : "cards"}`)}</span>
        </a>
      ) : (
        <p>{l("这个学科读到头了。", "That was the last leaf of this subject.")} <button class="btn" onClick={onMap}>{l("看地图", "See the map")}</button></p>
      )}
      {unlocks.length > 0 && <p class="chapter-facts">{l("这一组也是这些的基础：", "This also leads to: ")}{unlocks.map((u, i) => <span key={u.id}>{i > 0 && l("、", ", ")}<LeafLink world={world} to={u} /></span>)}</p>}
    </footer>
  );
}
