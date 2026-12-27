import type { Placed } from "./layout";

/** a leaf's cards are drawn one by one along its line */
const MARK = 16;

/** The rule a title stands on: a leaf's is made of its cards, everything above it shows its studied share. */
export function Rule({ p, x, y }: { p: Placed; x: number; y: number }) {
  const { t } = p;
  if (t.kind === "card") return null;
  if (t.kind !== "leaf" || !t.cards)
    return (
      <>
        <path class="mind-line" d={`M${x} ${y}h${p.w}`} stroke-dasharray={t.kind === "leaf" ? "3 3" : undefined} />
        {t.seen > 0 && <path class="mind-seen" d={`M${x} ${y}h${Math.max(2, (p.w * t.seen) / t.cards)}`} />}
      </>
    );
  const step = Math.min(MARK, p.w / t.cards);
  const run = (seen: boolean) =>
    Array.from({ length: t.cards }, (_, i) => ((t.marks ? !!t.marks[i] : i < t.seen) === seen ? `M${x + i * step} ${y}h${Math.max(1, step - 2)}` : "")).join("");
  return (
    <>
      <path class="mind-line" d={`M${x + t.cards * step} ${y}H${x + p.w}`} />
      <path class="mind-slot" d={run(false)} />
      <path class="mind-seen" d={run(true)} />
    </>
  );
}
