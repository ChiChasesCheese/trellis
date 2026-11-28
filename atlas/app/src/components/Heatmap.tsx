import { heatCells, heatLevel } from "../heat";
import { fill, useT } from "../strings";
import "./Heatmap.css";

const CELL = 10, GAP = 3, LEFT = 0, TOP = 16;

export function Heatmap({ daily, end }: { daily: Record<string, number>; end: string }) {
  const t = useT();
  const cells = heatCells(daily, end);
  const cols = (cells.at(-1)?.col ?? 0) + 1;
  const w = LEFT + cols * (CELL + GAP);
  const h = TOP + 7 * (CELL + GAP);
  const total = cells.reduce((a, c) => a + c.value, 0);
  const months: { col: number; label: string }[] = [];
  let lastM = "";
  for (const c of cells) {
    if (c.row !== 0) continue;
    const m = c.date.slice(5, 7);
    if (m !== lastM) {
      months.push({ col: c.col, label: fill(t.heatMonth, { m: t.months[Number(m) - 1] ?? Number(m) }) });
      lastM = m;
    }
  }
  return (
    <figure class="heat" style="margin:0">
      <svg width={w} height={h} role="img" aria-label={fill(t.heatAria, { n: total })}>
        {months.map((m) => (
          <text key={m.col} x={LEFT + m.col * (CELL + GAP)} y={10}>
            {m.label}
          </text>
        ))}
        {cells.map((c) => (
          <rect key={c.date} class={`l${heatLevel(c.value)}`} x={LEFT + c.col * (CELL + GAP)} y={TOP + c.row * (CELL + GAP)} width={CELL} height={CELL} rx={1.5}>
            <title>{fill(t.heatCell, { date: c.date, n: c.value })}</title>
          </rect>
        ))}
      </svg>
    </figure>
  );
}
