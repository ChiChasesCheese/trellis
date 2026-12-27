// The colours in force, read from the page's tokens: a look or a theme changes them, and the canvas follows.
import type { LensId, Mark } from "./lens";

export interface Skin {
  marks: Record<Mark, string>;
  rule: string;
  hair: string;
  ink: string;
  well: string;
  dash: string;
}
/** how high a mark stands, as a share of a full one */
const TALL: Record<Mark, number> = { slot: 1, leaf: 1, leafDeep: 1, short: 0.4, mid: 0.7, tall: 1, ink: 1, blight: 1, solid: 1 };

/** Where a lens picks some marks out, the others lie low: what stands up is seen without its colour. */
export const heightOf = (m: Mark, lens: LensId): number => (m === "slot" && lens !== "studied" ? 0.4 : TALL[m]);

export function readSkin(el: Element): Skin {
  const s = getComputedStyle(el);
  const t = (name: string) => s.getPropertyValue(name).trim();
  const g = t("--graphite");
  return {
    marks: { slot: t("--tick-empty"), leaf: t("--leaf-4"), leafDeep: t("--leaf-5"), short: g, mid: g, tall: g, ink: t("--ink"), blight: t("--blight"), solid: g },
    rule: g,
    hair: t("--rule-strong"),
    ink: t("--ink"),
    well: t("--well"),
    dash: t("--faint"),
  };
}
