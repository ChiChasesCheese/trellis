import { ownCards } from "../../../cards";
import type { TNode } from "../../../tree";
import { markOf, seenMarks, type LensId, type Mark } from "./lens";

/** What a node's row shows under a lens: each card's place, filled or not, as on the plate. */
export function lineOf(lens: LensId, n: TNode, names: readonly { id: string }[] | null): { marks: boolean[]; mark: Mark } {
  const cards = ownCards(n);
  const cell = { n, x: 0, y: 0, h: 1, cards, seen: n.seen ? Math.min(cards, n.seen.length) : n.studied, head: n.kids.length ? 1 : 0, echo: false, span: 1, i: 0 } as const;
  const mark = markOf(lens, cell);
  const some = lens === "studied" || lens === "hold";
  return { mark, marks: mark === "slot" ? Array<boolean>(cards).fill(false) : some ? seenMarks(cell, names) : Array<boolean>(cards).fill(true) };
}

/** A row's cards as one ruled line, one element however many there are: filled stretches are stops of a gradient. */
export function Line({ marks, mark, wide }: { marks: boolean[]; mark: Mark; wide?: boolean }) {
  const n = marks.length;
  const at = (i: number) => `${((i / n) * 100).toFixed(2)}%`;
  const stops: string[] = [];
  for (let i = 0, from = 0; i < n; i++)
    if (i === n - 1 || marks[i + 1] !== marks[i]) stops.push(`${marks[i] ? "var(--fill, var(--graphite))" : "var(--tick-empty)"} ${at(from)} ${at(i + 1)}`), (from = i + 1);
  return <i class={`shelves-line m-${mark}${wide ? " is-wide" : ""}`} style={{ "--n": n, backgroundImage: `linear-gradient(90deg, ${stops.join(", ")})` }} aria-hidden="true" />;
}
