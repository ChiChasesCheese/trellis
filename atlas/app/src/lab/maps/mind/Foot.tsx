import { useL } from "../../kernel/hooks";
import type { World } from "../../kernel/protocol";
import { Key } from "../../ui/Key";
import { langTag } from "../../../context";
import type { TNode } from "../../../tree";

interface Props {
  world: World;
  node: TNode | null;
  open: boolean;
  foldable: boolean;
  onFold: () => void;
  onAll: () => void;
  onLevel: (d: 1 | -1) => void;
  onGo: (id: string) => void;
}
/** What the chosen node rests on and unlocks, by name; and the folding, for a mouse or a thumb. */
export function Foot({ world, node, open, foldable, onFold, onAll, onLevel, onGo }: Props) {
  const l = useL();
  const names = (ids: readonly string[] | null | undefined) => (ids ?? []).map((id) => world.tree.byId.get(id)).filter((n): n is TNode => !!n);
  const list = (name: string, cls: string, ns: TNode[]) =>
    ns.length > 0 && (
      <p class={cls}>
        <span>{name}</span>
        {ns.map((n) => (
          <button key={n.id} lang={langTag(world.doc.lang)} onClick={() => onGo(n.id)}>
            {n.title}
          </button>
        ))}
      </p>
    );
  return (
    <div class="mind-foot">
      <div class="mind-ties">
        {list(l("先修", "Rests on"), "is-before", names(node?.requires))}
        {list(l("之后", "Unlocks"), "is-after", names(node?.required_by))}
      </div>
        <div class="mind-tools">
          <button class="btn" disabled={!foldable} onClick={onFold}>{open ? l("收起", "Fold") : l("展开", "Unfold")}<Key of="e" /></button>
          <button class="btn" onClick={onAll}>{l("整枝", "Whole branch")}<Key of="shift+e" /></button>
          <button class="btn" onClick={() => onLevel(-1)} aria-label={l("全图少展开一层", "One level less everywhere")}>−</button>
          <button class="btn" onClick={() => onLevel(1)} aria-label={l("全图多展开一层", "One level more everywhere")}>+</button>
        </div>
    </div>
  );
}
