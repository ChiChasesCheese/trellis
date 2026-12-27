import { fill, getStrings, type Strings } from "./strings";

/** The strip's maths. Reach level: -1 no cards, 0 none, 1 <1/4, 2 1/4-1/2, 3 1/2-3/4, 4 3/4-all, 5 all. */
export function reachLevel(studied: number | null | undefined, cards: number): number {
  const r = studied ?? 0;
  if (!cards) return -1;
  if (!r) return 0;
  if (r >= cards) return 5;
  return 1 + Math.min(3, Math.floor((4 * r) / cards));
}

/** The strip's green: a studied tick must stand out from an empty one, and leaf-1 and leaf-2 are too pale for a 5 px
 * tick, so the fill starts at leaf-3 and deepens only for 75%+ and all. */
export const tickLevel = (studied: number | null | undefined, cards: number): number => Math.max(3, reachLevel(studied, cards));

export interface Ticks {
  n: number;
  on: number;
  /** cards per tick when the budget forces a share, else null */
  per: number | null;
}

/** One tick per card up to `max`; beyond that each tick stands for a share. A started node always shows one filled
 * tick and an unfinished one always shows one hollow tick, so the strip never lies at the ends. */
export function ticks(studied: number | null | undefined, cards: number, max: number): Ticks {
  const n = Math.min(cards, max);
  const r = studied ?? 0;
  if (!n) return { n: 0, on: 0, per: null };
  let on = r >= cards ? n : Math.floor((n * r) / cards);
  if (r > 0 && r < cards) on = Math.min(Math.max(on, 1), n - 1);
  if (r <= 0) on = 0;
  return { n, on, per: cards > max ? Math.round(cards / max) : null };
}

export function stripLabel(studied: number | null | undefined, cards: number, max: number, tr: Strings = getStrings("zh")): string {
  if (!cards) return tr.noCardsYet;
  const per = cards > max ? fill(tr.stripShare, { per: Math.round(cards / max) }) : "";
  return fill(tr.stripLabel, { studied: studied ?? 0, cards }) + per;
}

/** For the HTML strings markmap takes as labels. It accepts anything: data is checked on load, this is the second line. */
export const escapeHtml = (v: unknown) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** The same strip as an HTML string, for markmap node labels. */
export function stripHtml(studied: number | null | undefined, cards: number, max: number, tr: Strings = getStrings("zh")): string {
  if (!cards) return `<span class="strip strip--bare"></span>`;
  const t = ticks(studied, cards, max);
  const lvl = tickLevel(studied, cards);
  const items = Array.from({ length: t.n }, (_, i) => `<i${i < t.on ? ' class="on"' : ""}></i>`).join("");
  return `<span class="strip" style="--fill:var(--leaf-${lvl})" title="${escapeHtml(stripLabel(studied, cards, max, tr))}">${items}</span>`;
}

/** One card's tick (ADR 0017): filled when studied, empty when not, nothing when the Snapshot does not say. */
export function tickHtml(seen: boolean | null, tr: Strings = getStrings("zh")): string {
  if (seen == null) return "";
  const label = escapeHtml(seen ? tr.cardSeen : tr.cardUnseen);
  return `<span class="strip strip--card" style="--fill:var(--leaf-5)" title="${label}"><i${seen ? ' class="on"' : ""}></i></span>`;
}

export const pct = (x: number | null | undefined): string => (x == null ? "–" : Math.round(100 * x) + "%");
