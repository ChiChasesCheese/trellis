type Paint = Readonly<Record<string, string>>;
const SPELL = {
  style: (p: Paint) => `style="${Object.entries(p).map(([k, v]) => `${k}:${v}`).join(";")}"`,
  attribute: (p: Paint) => Object.entries(p).map(([k, v]) => `${k}="${v}"`).join(" "),
};

/** Two boxes and a line, coloured the way a card's drawings are. */
export function drawing(way: keyof typeof SPELL, [a, b]: readonly [string, string]): string {
  const paint = SPELL[way];
  const box = (x: number, word: string) =>
    `<rect x="${x}" y="12" width="84" height="40" rx="4" ${paint({ fill: "var(--chip)", stroke: "var(--accent)" })}/>` +
    `<text x="${x + 42}" y="37" font-size="13" text-anchor="middle" ${paint({ fill: "var(--accent)" })}>${word}</text>`;
  return `<svg viewBox="0 0 232 64">${box(4, a)}${box(144, b)}<path d="M88 32H138M131 26l7 6-7 6" ${paint({ fill: "none", stroke: "var(--dim)" })}/></svg>`;
}
