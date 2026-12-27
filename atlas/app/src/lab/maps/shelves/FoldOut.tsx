import type { ComponentChildren, RefObject } from "preact";
import type { Atlas, World } from "../../kernel/protocol";
import { langTag } from "../../../context";
import { cardSeen, summaryOf, type TNode } from "../../../tree";
import { rowLabel, sharedLead } from "../../../cards";
import { useL } from "../../kernel/hooks";
import { cardName } from "../../ui/names";
import { Key } from "../../ui/Key";
import { Tick } from "./Tick";

/** A leaf opened where it stands: what it is about, what it rests on and unlocks, and its cards by name. */
export function FoldOut({ box, atlas, world, node, next, onSelect, onRead }: { box: RefObject<HTMLDivElement | null>; next: TNode | null; atlas: Atlas; world: World; node: TNode; onSelect: (id: string) => void; onRead: (id: string, card?: string) => void }) {
  const l = useL();
  return (
    <div class="shelves-fold" ref={box} role="group" aria-label={node.title}>
      <h2 class="shelves-name" lang={langTag(world.doc.lang)}>{node.title}</h2>
      <LeafBody atlas={atlas} world={world} node={node} onSelect={onSelect} onRead={onRead} />
      {next && (
        <button class="shelves-next" data-next onClick={() => onSelect(next.id)}>
          <span>{l("下一组", "Next")}</span>
          <span lang={langTag(world.doc.lang)}>{next.title}</span>
        </button>
      )}
    </div>
  );
}

/** The same content on the plate and in the phone's list. */
export function LeafBody({ atlas, world, node, onSelect, onRead }: { atlas: Atlas; world: World; node: TNode; onSelect: (id: string) => void; onRead: (id: string, card?: string) => void }) {
  const l = useL();
  const names = world.names(node.id);
  const lead = sharedLead(names?.map((c) => c.label ?? c.id) ?? []);
  const lang = langTag(world.doc.lang);
  const summary = summaryOf(node);
  const get = (ids: readonly string[] | null | undefined) => (ids ?? []).map((id) => world.tree.byId.get(id)).filter((n): n is TNode => !!n);
  const ties = (name: string, ns: TNode[]): ComponentChildren =>
    ns.length > 0 && (
      <div class="shelves-ties">
        <dt>{name}</dt>
        <dd lang={lang}>
          {ns.map((n) => (
            <button key={n.id} onClick={() => onSelect(n.id)}>
              {n.title}
            </button>
          ))}
        </dd>
      </div>
    );
  const requires = ties(l("先修", "Rests on"), get(node.requires));
  const unlocks = ties(l("之后", "Unlocks"), get(node.required_by));
  return (
    <>
      {summary && <p lang={lang}>{summary}</p>}
      {node.cards > 0 && (
        <button class="btn shelves-read" data-read onClick={() => onRead(node.id)}>
          {l("读这一组", "Read these cards")}
          <Key of="enter" />
        </button>
      )}
      {(requires || unlocks) && <dl>{requires}{unlocks}</dl>}
      {names && names.length > 0 && (
        <ol class="shelves-cards" lang={lang} aria-label={l("卡片", "Cards")}>
          {names.map((c) => (
            <li key={c.id}>
              <button data-card={c.id} onClick={() => onRead(node.id, c.id)}>
                <Tick seen={cardSeen(node, c.id)} lang={atlas.lang} />
                <span>{cardName(rowLabel(c.label ?? c.id, lead), world.title)}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
      {names === null && <p class="shelves-dim">{l("正在取卡片名…", "Fetching card names…")}</p>}
      {names?.length === 0 && node.kids.length === 0 && <p class="shelves-dim">{l("这里还没有卡片。", "No cards here yet.")}</p>}
    </>
  );
}
