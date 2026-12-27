import { heatCells, heatLevel, heatMonths } from "../../../heat";
import { useL } from "../../kernel/hooks";

const CELL = 9;
const STEP = 12;
const TOP = 18;
const EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Half a year of work, a square a day. The sentence under it says what the squares show. */
export function Heat({ daily, end }: { daily: Record<string, number>; end: string | null }) {
  const l = useL();
  if (!end) return null;
  const cells = heatCells(daily, end);
  const width = ((cells.at(-1)?.col ?? 0) + 1) * STEP - (STEP - CELL);
  const reviews = cells.reduce((s, c) => s + c.value, 0);
  const days = cells.filter((c) => c.value > 0).length;
  const said = l(`最近 26 周有 ${days} 天在学，共复习 ${reviews.toLocaleString("en-US")} 张次`, `${days} days of study in the last 26 weeks, ${reviews.toLocaleString("en-US")} reviews`);
  return (
    <figure class="desk-heat">
      <svg viewBox={`0 0 ${width} ${TOP + 7 * STEP - (STEP - CELL)}`} width={width} role="img" aria-label={said}>
        {heatMonths(cells).map((m) => (
          <text key={m.col} x={m.col * STEP} y={10}>{l(`${m.month}月`, EN[m.month - 1] ?? "")}</text>
        ))}
        {cells.map((c) => (
          <rect key={c.date} class={`l${heatLevel(c.value)}`} x={c.col * STEP} y={TOP + c.row * STEP} width={CELL} height={CELL}>
            <title>{l(`${c.date}：${c.value} 张`, `${c.date}: ${c.value}`)}</title>
          </rect>
        ))}
      </svg>
      <figcaption aria-hidden="true">{said}</figcaption>
    </figure>
  );
}
