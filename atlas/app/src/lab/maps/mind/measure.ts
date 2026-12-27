import type { Twig } from "./layout";

/** the type of each kind, as the stylesheet sets it (mind.css): widths are measured, never guessed */
const TYPE: Record<Twig["kind"], [weight: number, size: number]> = { root: [600, 24], subject: [500, 15], branch: [600, 15], leaf: [400, 14], card: [400, 13.5] };
/** the mark in front of a card's name */
const LEAD = 17;
/** the count under the root's name */
const COUNT = 124;

export function measurer(face: string): (t: Twig) => number {
  const g = document.createElement("canvas").getContext("2d");
  const known = new Map<string, number>();
  return (t) => {
    const id = t.kind + t.title;
    let w = known.get(id);
    if (w === undefined) {
      const [weight, size] = TYPE[t.kind];
      if (g) g.font = `${weight} ${size}px ${face}`;
      w = Math.ceil((g?.measureText(t.title).width ?? t.title.length * size) + 2 + (t.kind === "card" ? LEAD : 0));
      known.set(id, w);
    }
    return Math.max(w, t.kind === "root" ? COUNT : 24);
  };
}
