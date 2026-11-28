import { stripLabel, reachLevel, ticks } from "../strip";
import "./Strip.css";

interface Props {
  studied: number | null | undefined;
  cards: number;
  max?: number;
  big?: boolean;
}

export function Strip({ studied, cards, max = 24, big = false }: Props) {
  if (!cards) return <span class="strip strip--bare" role="img" aria-label="还没有卡" title="还没有卡" />;
  const t = ticks(studied, cards, max);
  const label = stripLabel(studied, cards, max);
  const lvl = Math.max(1, reachLevel(studied, cards));
  return (
    <span class={`strip${big ? " strip--big" : ""}`} style={`--fill:var(--leaf-${lvl})`} role="img" aria-label={label} title={label}>
      {Array.from({ length: t.n }, (_, i) => (
        <i key={i} class={i < t.on ? "on" : ""} />
      ))}
    </span>
  );
}
