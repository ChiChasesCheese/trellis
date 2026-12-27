import { useCallback } from "preact/hooks";
import type { Atlas, CardHandle, CardProps, MapHandle, MapProps } from "../../kernel/protocol";
import { around, firstReadable } from "../../kernel/trail";
import { literal } from "./trace";
import type { BenchState } from "./useBench";

/** Exactly what the two parts receive. The contract beside the stage prints these same objects. Every call a part makes is noted on its way through. */
export function usePartProps(atlas: Atlas, bench: BenchState): { map: MapProps | null; card: CardProps | null; error: Error | null } {
  const { place, world, remote, go, note, map, card } = bench;
  const exposeMap = useCallback((h: MapHandle | null) => void (map.current = h), [map]);
  const exposeCard = useCallback(
    (h: CardHandle | null) => {
      const reveal = () => {
        const used = h?.reveal() ?? false;
        note("reveal", String(used));
        return used;
      };
      card.current = h && { anchor: h.anchor, reveal };
    },
    [card, note],
  );
  if (place.at !== "map" && place.at !== "card") return { map: null, card: null, error: null };

  const said = <A extends (string | null | undefined)[]>(name: string, act: (...a: A) => void) => (...a: A) => {
    note(name, a.filter((x) => x !== undefined).map(literal).join(", "));
    act(...a);
  };
  const { domain, node: id } = place;
  const mapProps: MapProps = {
    atlas,
    world,
    domainId: domain,
    selected: id,
    active: place.at === "map",
    onSelect: said("onSelect", (n: string | null) => go({ do: "map", domain, node: n })),
    onRead: said("onRead", (n: string, c?: string | null) => {
      const asked = world?.tree.byId.get(n);
      const hit = asked && world && firstReadable(world.trail, asked);
      if (hit) go({ do: "read", domain: world.id, node: hit.id, card: hit.id === n ? c : null });
    }),
    onSubject: said("onSubject", (d: string | null) => go({ do: "map", domain: d })),
    expose: exposeMap,
  };
  const node = place.at === "card" ? (world?.tree.byId.get(place.node) ?? null) : null;
  const cards = node && world ? world.cards(node.id) : null;
  const error = remote?.status === "error" ? remote.error : cards instanceof Error ? cards : null;
  const first = Array.isArray(cards) ? cards[0] : undefined;
  if (place.at !== "card" || !world || !node || !Array.isArray(cards) || !first) return { map: mapProps, card: null, error };
  const { prev, next } = around(world.trail, node.id);
  const cardProps: CardProps = {
    atlas,
    world,
    node,
    cards,
    current: cards.find((c) => c.id === place.card)?.id ?? first.id,
    active: true,
    onCurrent: said("onCurrent", (c: string) => go({ do: "read", domain: world.id, node: node.id, card: c })),
    onLeaf: said("onLeaf", (n: string) => go({ do: "read", domain: world.id, node: n })),
    prev,
    next,
    onMap: said("onMap", () => go({ do: "flip" })),
    expose: exposeCard,
  };
  return { map: mapProps, card: cardProps, error };
}
