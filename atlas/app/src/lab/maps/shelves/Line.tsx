import { ownCards } from "../../../cards";
import type { TNode } from "../../../tree";
import { markOf, type LensId, type Mark } from "./lens";

/** What a node's row shows under a lens: how many marks, what share is filled, and how. */
export function lineOf(lens: LensId, n: TNode): { n: number; on: number; mark: Mark } {
  const cards = ownCards(n);
  const seen = n.seen ? Math.min(cards, n.seen.length) : (n.studied ?? 0);
  const mark = markOf(lens, { n, x: 0, y: 0, h: 1, cards, seen, head: n.kids.length ? 1 : 0, i: 0 });
  const on = mark === "slot" ? 0 : lens === "studied" || lens === "hold" ? seen / Math.max(1, cards) : 1;
  return { n: cards, on, mark };
}

/** A row's cards as one ruled line, one element however many there are. */
export const Line = ({ n, on, mark, wide }: { n: number; on: number; mark: Mark; wide?: boolean }) => (
  <i class={`shelves-line m-${mark}${wide ? " is-wide" : ""}`} style={{ "--n": n, "--on": Math.round(on * n) || (on > 0 ? 1 : 0) }} aria-hidden="true" />
);
