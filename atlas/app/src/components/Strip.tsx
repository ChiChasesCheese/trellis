import { stripLabel, reachLevel, ticks } from "../strip";
import { useT } from "../strings";
import "./Strip.css";

interface Props {
  studied: number | null | undefined;
  cards: number;
  max?: number;
  big?: boolean;
}

/** One card's tick (ADR 0017): filled when studied, empty when not; nothing when the Snapshot does not say. With
 * `quiet` it is decoration beside text that says the same. */
export function CardTick({ seen, quiet = false }: { seen: boolean | null; quiet?: boolean }) {
  const tr = useT();
  if (seen == null) return null;
  const label = seen ? tr.cardSeen : tr.cardUnseen;
  return (
    <span class="strip strip--card" style="--fill:var(--leaf-5)" {...(quiet ? { "aria-hidden": "true" } : { role: "img", "aria-label": label, title: label })}>
      <i class={seen ? "on" : ""} />
    </span>
  );
}

/** A card's state for screen readers, after its label (the tick beside it is decoration). */
export function SeenSr({ seen }: { seen: boolean | null }) {
  const tr = useT();
  return seen == null ? null : <span class="sr">，{seen ? tr.cardSeen : tr.cardUnseen}</span>;
}

export function Strip({ studied, cards, max = 24, big = false }: Props) {
  const tr = useT();
  if (!cards) return <span class="strip strip--bare" role="img" aria-label={tr.noCardsYet} title={tr.noCardsYet} />;
  const t = ticks(studied, cards, max);
  const label = stripLabel(studied, cards, max, tr);
  // a studied tick must stand out from an empty one even when little is studied: leaf-1 and leaf-2 are too pale for a
  // 5 px tick, so the fill starts at leaf-3 and deepens only for 75%+ and all
  const lvl = Math.max(3, reachLevel(studied, cards));
  return (
    <span class={`strip${big ? " strip--big" : ""}`} style={`--fill:var(--leaf-${lvl})`} role="img" aria-label={label} title={label}>
      {Array.from({ length: t.n }, (_, i) => (
        <i key={i} class={i < t.on ? "on" : ""} />
      ))}
    </span>
  );
}
