import { useEffect, useRef } from "preact/hooks";
import type { MapProps } from "../../kernel/protocol";
import type { TNode } from "../../../tree";

/** The reference map: nested lists of real buttons. */
export default function Outline({ atlas, world, selected, onSelect, onRead, onSubject, expose }: MapProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const at = (id: string) => root.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`) ?? null;
    expose({ rectOf: (id) => at(id)?.getBoundingClientRect() ?? null });
    return () => expose(null);
  }, [expose]);
  const node = (n: TNode) => (
    <li key={n.id}>
      <button data-id={n.id} aria-pressed={n.id === selected} onClick={() => (n.id === selected ? onRead(n.id) : onSelect(n.id))}>
        {n.title}
      </button>
      {n.kids.length > 0 && <ul>{n.kids.map(node)}</ul>}
    </li>
  );
  return (
    <div class="outline" ref={root}>
      <ul>
        {world
          ? world.tree.roots.map(node)
          : atlas.index.domains.map((d) => (
              <li key={d.id}>
                <button data-id={d.id} onClick={() => onSubject(d.id)}>
                  {d.title}
                </button>
              </li>
            ))}
      </ul>
    </div>
  );
}
