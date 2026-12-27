import { useMemo } from "preact/hooks";
import { cardSeen, type TNode } from "../../../tree";
import type { Grade } from "../../kernel/journal";
import type { World } from "../../kernel/protocol";
import type { StopMark } from "../../ui/stops";
import { hit, marks, way, type Mini, type Spot } from "./layout";

interface Props {
  world: World;
  mini: Mini;
  width: number;
  node: TNode;
  /** place of the card being read among its leaf's */
  at: number;
  next: TNode | null;
  /** what was said of this leaf's cards since it was opened */
  graded: (Grade | null)[];
  walked: string[];
  over: string | null;
  stopOf: (id: string) => StopMark | null;
  onOver: (n: TNode | null) => void;
  onGo: (n: TNode, card: number | null) => void;
}

/** Which marks are studied: by card when the names are here, otherwise counted from the first. */
const seenIn = (world: World, s: Spot) => {
  const ids = world.names(s.n.id);
  const count = s.n.seen?.length ?? s.n.studied ?? 0;
  return (i: number) => (ids?.[i] ? cardSeen(s.n, ids[i].id) === true : i < count);
};

/** For the eye and the pointer. The same places are reached from the buttons under it and from the map, so it is hidden from
 * a screen reader rather than read out mark by mark. */
export function Picture({ world, mini, width, node, at, next, graded, walked, over, stopOf, onOver, onGo }: Props) {
  const [seen, slots] = useMemo(() => {
    const of = mini.spots.map((s) => [s, seenIn(world, s)] as const);
    return [of.map(([s, on]) => marks(mini, s, on)).join(""), of.map(([s, on]) => marks(mini, s, (i) => !on(i))).join("")];
  }, [mini, world]);
  const spot = (id: string | undefined) => mini.spots.find((s) => s.n.id === id);
  const here = spot(node.id);
  const from = spot(walked[0]);
  const frame = (s: Spot, by: number) => ({ x: s.x - by - 1, y: s.y - by - 1, width: s.w + by * 2, height: s.h + by * 2, rx: 2 });
  const under = (e: MouseEvent & { currentTarget: SVGSVGElement }) => {
    const b = e.currentTarget.getBoundingClientRect();
    return hit(mini, e.clientX - b.left - 3, e.clientY - b.top - 4);
  };
  const hot = spot(over ?? undefined);
  return (
    <svg
      class="locator-picture" aria-hidden="true" width={width} height={mini.h + 8} viewBox={`-3 -4 ${width} ${mini.h + 8}`}
      onPointerMove={(e) => onOver(under(e)?.spot.n ?? null)}
      onPointerLeave={() => onOver(null)}
      onClick={(e) => { const h = under(e); if (h) onGo(h.spot.n, h.card); }}
    >
      <path class="locator-slot" d={slots} />
      <path class="locator-seen" d={seen} />
      {mini.spots.map((s) => walked.includes(s.n.id) && <circle key={s.n.id} class="locator-was" cx={s.x - 5} cy={s.y + (mini.dy - 2) / 2} r="1.8" />)}
      {mini.spots.map((s) => {
        const m = stopOf(s.n.id);
        const [x, y] = [s.x + s.w + 9, s.y + Math.min(s.h, mini.dy) / 2];
        return m && (
          <g key={s.n.id} class={`locator-stop is-${m.state}`}>
            <circle cx={x} cy={y} r="6.5" />
            <text x={x} y={y + 3.2}>{m.n}</text>
          </g>
        );
      })}
      {from && here && <path class="locator-way" d={way(from, here, mini.dy)} />}
      {next && spot(next.id) && <rect class="locator-next" {...frame(spot(next.id)!, 1.5)} />}
      {hot && hot !== here && <rect class="locator-over" {...frame(hot, 1.5)} />}
      {here && <rect class="locator-here" {...frame(here, 2)} />}
      {here && ([1, 2, 3] as const).map((g) => <path key={g} class={`locator-g${g}`} d={marks(mini, here, (i) => graded[i] === g)} />)}
      {here && <path class="locator-card" d={marks(mini, here, (i) => i === at)} />}
    </svg>
  );
}
