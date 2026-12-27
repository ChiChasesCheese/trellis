import type { RefObject } from "preact";
import { cardSeen, summaryOf, type TNode } from "../../../tree";
import { rowLabel, sharedLead } from "../../../cards";
import { langTag } from "../../../context";
import { useL } from "../../kernel/hooks";
import type { World } from "../../kernel/protocol";
import { Key } from "../../ui/Key";
import { cardName } from "../../ui/names";

interface Props {
  box: RefObject<HTMLDivElement | null>;
  world: World;
  node: TNode;
  /** where its name stands on the scrolled content: its left end, its line, its right end, and the side of the root it is on */
  at: { x: number; y: number; end: number; side: 1 | -1 };
  width: number;
  /** its cards are listed, or no longer */
  onList: (open: boolean) => void;
  onGo: (id: string) => void;
  onRead: (id: string, card?: string) => void;
}
/** What a leaf is about, and the way in to read it. Its cards by name, when asked for. */
export function Note({ box, world, node, at, width, onList, onGo, onRead }: Props) {
  const l = useL();
  const lang = langTag(world.doc.lang);
  const summary = summaryOf(node);
  const names = world.names(node.id);
  const lead = sharedLead(names?.map((c) => c.label ?? c.id) ?? []);
  const get = (ids: readonly string[] | null | undefined) => (ids ?? []).map((id) => world.tree.byId.get(id)).filter((n): n is TNode => !!n);
  const ties = [
    { name: l("先修", "Rests on"), ns: get(node.requires) },
    { name: l("之后", "Unlocks"), ns: get(node.required_by) },
  ].filter((t) => t.ns.length > 0);
  return (
    <div class="mind-note" ref={box} role="group" aria-label={node.title} style={{ left: `${Math.round(at.side === 1 ? at.x : at.end - width)}px`, top: `${Math.round(at.y + 8)}px`, width: `${width}px` }}>
      {summary && <p lang={lang}>{summary}</p>}
      {node.cards > 0 ? (
        <button class="btn" onClick={() => onRead(node.id)}>
          {l("读这一组", "Read these cards")}
          <Key of="enter" />
        </button>
      ) : (
        l("这里还没有卡片。", "No cards here yet.")
      )}
      {!!names?.length && (
        <details onToggle={(e) => onList(e.currentTarget.open)}>
          <summary>{l(`看看这 ${names.length} 张卡片`, names.length === 1 ? "See the card" : `See the ${names.length} cards`)}</summary>
          <ol lang={lang}>
            {names.map((c) => (
              <li key={c.id}>
                <button data-card={c.id} onClick={() => onRead(node.id, c.id)}>
                  <i class={cardSeen(node, c.id) ? "is-on" : ""} aria-hidden="true" />
                  <span>{cardName(rowLabel(c.label ?? c.id, lead), world.title)}</span>
                </button>
              </li>
            ))}
          </ol>
        </details>
      )}
      {ties.length > 0 && (
        <dl class="mind-ties">
          {ties.map((t) => (
            <>
              <dt>{t.name}</dt>
              <dd lang={lang}>{t.ns.map((n) => <button key={n.id} onClick={() => onGo(n.id)}>{n.title}</button>)}</dd>
            </>
          ))}
        </dl>
      )}
    </div>
  );
}
