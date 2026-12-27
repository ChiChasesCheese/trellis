import { useL } from "../../kernel/hooks";
import type { CardProps, MapProps } from "../../kernel/protocol";
import type { Shelf } from "../../kernel/recipe";
import { useLoaded } from "./useLoaded";

export interface Chosen {
  map: string;
  card: string;
}
interface Props {
  shelf: Shelf;
  chosen: Chosen;
  map: MapProps | null;
  card: CardProps | null;
  error: Error | null;
}

/** Two panes. The map stays mounted and asleep behind a card, as in the real shell. */
export function Stage({ shelf, chosen, map, card, error }: Props) {
  const l = useL();
  const A = useLoaded(shelf.parts.map, chosen.map);
  const B = useLoaded(shelf.parts.card, chosen.card);
  const trouble = error?.message ?? (A.failed || B.failed ? l("这个零件没有加载成功，换一个试试。", "This part did not load. Try another one.") : null);
  const reading = map?.active === false;
  return (
    <>
      <div class="making-pane" data-pane="map" tabIndex={-1} inert={reading}>
        {A.Part && map && <A.Part key={A.id} {...map} />}
      </div>
      {reading && (
        <div class="making-pane" data-pane="card" tabIndex={-1}>
          {B.Part && card && <B.Part key={`${B.id} ${card.node.id}`} {...card} />}
        </div>
      )}
      {trouble && <p class="making-trouble" role="alert">{trouble}</p>}
    </>
  );
}
