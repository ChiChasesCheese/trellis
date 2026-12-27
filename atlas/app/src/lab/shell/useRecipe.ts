import { useCallback, useEffect, useState } from "preact/hooks";
import { readRecipe, writeRecipe, type Recipe, type Shelf } from "../kernel/recipe";

const KEY = "trellis-lab-recipe";
const saved = (): Partial<Recipe> => {
  try {
    return (JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}) as Partial<Recipe>;
  } catch {
    return {};
  }
};

/** The chosen parts, in the URL and remembered here; and the skin, which is known only once its stylesheet is in. */
export function useRecipe(shelf: Shelf, theme: string): [Recipe, (r: Recipe) => void, string] {
  const [recipe, set] = useState(() => readRecipe(shelf, location.search, saved()));
  const [look, setLook] = useState("");
  const choose = useCallback(
    (r: Recipe) => {
      set(r);
      history.replaceState(null, "", location.pathname + writeRecipe(shelf, r, location.search) + location.hash);
      try {
        localStorage.setItem(KEY, JSON.stringify(r));
      } catch {
        /* the URL still has it */
      }
    },
    [shelf],
  );
  useEffect(() => {
    let live = true;
    const wear = () => live && ((document.documentElement.dataset.look = recipe.look), setLook(recipe.look));
    void Promise.resolve(shelf.looks.find((l) => l.id === recipe.look)?.load?.()).then(wear, wear);
    return () => {
      live = false;
    };
  }, [shelf, recipe.look]);
  return [recipe, choose, `${look}-${theme}`];
}
