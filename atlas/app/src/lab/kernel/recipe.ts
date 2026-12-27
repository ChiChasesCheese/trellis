// A recipe is one part per slot plus a look. It lives in the query string, so every combination has its own link, and
// Back never walks through picker clicks.
import type { Look, Part, Slot, Words } from "./protocol";

export type Recipe = Record<Slot, string> & { look: string };
export interface Direction {
  id: string;
  name: Words;
  why: Words;
  recipe: Recipe;
}
export interface Shelf {
  parts: { [S in Slot]: Part<S>[] };
  looks: Look[];
  directions: Direction[];
}

export const SLOTS = ["home", "map", "card", "companion"] as const satisfies readonly Slot[];
const KEYS = [...SLOTS, "look"] as const;

const known = (shelf: Shelf, key: (typeof KEYS)[number], id: string | null): id is string =>
  !!id && (key === "look" ? shelf.looks : (shelf.parts[key] as { id: string }[])).some((x) => x.id === id);

/** The query wins, then what this browser chose before, then the first direction. An unknown id is ignored, not an error. */
export function readRecipe(shelf: Shelf, search: string, saved: Partial<Recipe> = {}): Recipe {
  const q = new URLSearchParams(search);
  const dir = shelf.directions.find((d) => d.id === q.get("d"));
  const base = dir?.recipe ?? shelf.directions[0]!.recipe;
  const out = { ...base };
  for (const k of KEYS) {
    const asked = q.get(k);
    if (known(shelf, k, asked)) out[k] = asked;
    else if (!dir && known(shelf, k, saved[k] ?? null)) out[k] = saved[k]!;
  }
  return out;
}

export const directionOf = (shelf: Shelf, r: Recipe): Direction | null => shelf.directions.find((d) => KEYS.every((k) => d.recipe[k] === r[k])) ?? null;

/** Keeps every other parameter (`?data=`). A recipe that is a named direction is written by its name. */
export function writeRecipe(shelf: Shelf, r: Recipe, search: string): string {
  const q = new URLSearchParams(search);
  for (const k of [...KEYS, "d"]) q.delete(k);
  const d = directionOf(shelf, r);
  if (d) q.set("d", d.id);
  else for (const k of KEYS) q.set(k, r[k]);
  return "?" + q.toString();
}
