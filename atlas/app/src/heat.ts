export interface HeatCell {
  date: string;
  value: number;
  /** column (week) and row (weekday, Monday = 0) */
  col: number;
  row: number;
}

const DAY = 86400000;
const parse = (iso: string) => Date.parse(iso + "T00:00:00Z");
const fmt = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** 26 weeks (182 days) ending at `end`, as week columns that start on Monday. */
export function heatCells(daily: Record<string, number>, end: string, weeks = 26): HeatCell[] {
  const endMs = parse(end);
  const endRow = (new Date(endMs).getUTCDay() + 6) % 7;
  const startMs = endMs - endRow * DAY - (weeks - 1) * 7 * DAY;
  const cells: HeatCell[] = [];
  for (let ms = startMs, i = 0; ms <= endMs; ms += DAY, i++) {
    const date = fmt(ms);
    cells.push({ date, value: daily[date] ?? 0, col: Math.floor(i / 7), row: i % 7 });
  }
  return cells;
}

/** 0 none, then four shades at 1, 15, 40, 80+ cards a day (the prototype's thresholds). */
export function heatLevel(v: number): number {
  return v <= 0 ? 0 : v < 15 ? 1 : v < 40 ? 2 : v < 80 ? 3 : v < 140 ? 4 : 5;
}

/** The columns that carry a month's name: the first Monday of each month, less a first month too short to fit its own. */
export function heatMonths(cells: HeatCell[], room = 3): { col: number; month: number }[] {
  const months: { col: number; month: number }[] = [];
  for (const c of cells) {
    const month = Number(c.date.slice(5, 7));
    if (c.row === 0 && month !== months.at(-1)?.month) months.push({ col: c.col, month });
  }
  return months.length > 1 && months[1]!.col < room ? months.slice(1) : months;
}
