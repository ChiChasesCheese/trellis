import type { Move, Place } from "../../kernel/place";

/** One trip through the state machine: what set it off, and what went in and came out of `step`. */
export interface Trip {
  /** a key combination ("shift+e"), or null for a click or a scroll */
  key: string | null;
  from: Place;
  move: Move;
  to: Place;
}

/** A value as it would be typed in the source: `{ at: "map", node: null }`. */
export function literal(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(literal).join(", ")}]`;
  if (typeof v === "object" && v !== null)
    return `{ ${Object.entries(v)
      .filter(([, x]) => x !== undefined)
      .map(([k, x]) => `${k}: ${literal(x)}`)
      .join(", ")} }`;
  return v === undefined ? "undefined" : JSON.stringify(v);
}

export const rectText = (r: { x: number; y: number; width: number; height: number } | null): string =>
  r ? `DOMRect ${[r.x, r.y, r.width, r.height].map(Math.round).join(", ")}` : "null";

/** Where a new visitor starts: the subject studied furthest among those small enough to load at once. */
export function startDomain(domains: readonly { id: string; cards: number; reach?: number | null }[], most = 350): string | null {
  const small = domains.filter((d) => d.cards > 0 && d.cards <= most);
  return [...(small.length ? small : domains)].sort((a, b) => (b.reach ?? 0) - (a.reach ?? 0))[0]?.id ?? null;
}

const has = <K extends string>(v: object, k: K): v is Record<K, unknown> => k in v;
/** What one member of the contract holds, short enough for its line. Functions say nothing until they are called. */
export function valueText(v: unknown): string {
  if (v === undefined || typeof v === "function") return "";
  if (typeof v !== "object" || v === null) return literal(v);
  if (Array.isArray(v)) return `[${v.length}]`;
  if (has(v, "skin") && has(v, "lang")) return literal({ lang: v.lang, skin: v.skin });
  if (has(v, "trail") && has(v, "title") && Array.isArray(v.trail)) return `${literal(v.title)}, trail[${v.trail.length}]`;
  return has(v, "title") ? literal(v.title) : "{ … }";
}
