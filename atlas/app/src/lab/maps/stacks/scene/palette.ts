// Colours come from the page's tokens and from nothing else, whatever syntax a look writes them in: the browser paints each
// one on a pixel and we read the pixel.
export type Rgba = [number, number, number, number];

const TOKENS = ["stock", "card", "graphite", "rule-strong", "ink", "blight", "leaf-1", "leaf-2", "leaf-4"] as const;
export type Tokens = Record<(typeof TOKENS)[number], Rgba>;

export interface Palette {
  /** in the order of `Ink` */
  flats: Rgba[];
  face: Rgba;
  side: Rgba;
  /** the line between two sheets */
  seam: Rgba;
  studiedFace: Rgba;
  studiedSide: Rgba;
  studiedSeam: Rgba;
  tab: Rgba;
  ink: Rgba;
}

export function readTokens(at: Element): Tokens {
  const probe = document.createElement("i");
  probe.style.display = "none";
  at.append(probe);
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const read = (name: string): Rgba => {
    probe.style.color = `var(--${name})`;
    if (!ctx) return [0.5, 0.5, 0.5, 1];
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = getComputedStyle(probe).color;
    ctx.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0, a = 0] = ctx.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255, a / 255];
  };
  const out = Object.fromEntries(TOKENS.map((t) => [t, read(t)])) as Tokens;
  probe.remove();
  return out;
}

export const mix = (a: Rgba, b: Rgba, t: number): Rgba => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
const BLACK: Rgba = [0, 0, 0, 1];
const alpha = (c: Rgba, a: number): Rgba => [c[0], c[1], c[2], a];

/** Paper on a mat on a table, lit from the upper left. In the dark the paper is lifted out of the card colour, or a white
 * sheet's shade would be all that is left of it. */
export function paletteOf(t: Tokens, dark: boolean): Palette {
  const table = dark ? mix(t.stock, BLACK, 0.42) : mix(t.stock, t.graphite, 0.12);
  const mat = dark ? t.stock : mix(t.stock, t.graphite, 0.03);
  const face = dark ? mix(t.card, t.graphite, 0.15) : t.card;
  const side = dark ? mix(t.card, t.graphite, 0.3) : mix(t.card, t.graphite, 0.26);
  return {
    flats: [table, mat, alpha(dark ? BLACK : t.graphite, dark ? 0.55 : 0.2), t["rule-strong"], t.ink, dark ? mix(t.stock, t.graphite, 0.05) : t.stock, alpha(t.ink, 0.12)],
    face,
    side,
    seam: dark ? mix(t.stock, BLACK, 0.2) : mix(t.card, t.graphite, 0.58),
    studiedFace: dark ? mix(t["leaf-1"], t["leaf-2"], 0.55) : mix(t["leaf-1"], t["leaf-2"], 0.12),
    studiedSide: t["leaf-4"],
    studiedSeam: mix(t["leaf-4"], dark ? BLACK : t.graphite, 0.42),
    tab: t.blight,
    ink: t.ink,
  };
}
