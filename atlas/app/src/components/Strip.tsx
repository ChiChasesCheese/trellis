import { stripLabel, reachLevel, ticks } from "../strip";
import { useT } from "../strings";
import "./Strip.css";

interface Props {
  studied: number | null | undefined;
  cards: number;
  max?: number;
  big?: boolean;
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
