import { useCallback, useState } from "preact/hooks";
import { ancestors } from "../../../tree";
import type { World } from "../../kernel/protocol";
import { ROOT } from "./twigs";

/** what the reader has unfolded in each subject, for as long as the page is open: coming back finds the same map */
const kept = new Map<string, ReadonlySet<string>>();

/** What is open: `first` until the reader folds something or goes somewhere folded; the way to the chosen node always is. */
export function useFolds(world: World | null, selected: string | null, first: ReadonlySet<string> | null): [ReadonlySet<string>, (next: ReadonlySet<string>) => void] {
  const id = world?.id ?? "";
  const [, redraw] = useState(0);
  let open = kept.get(id) ?? first ?? new Set([ROOT]);
  if (world && first && selected && world.tree.byId.has(selected)) {
    const way = ancestors(world.tree, selected).map((n) => n.id);
    if (way.some((k) => !open.has(k))) kept.set(id, (open = new Set([...open, ...way])));
  }
  const set = useCallback((next: ReadonlySet<string>) => (kept.set(id, next), redraw((n) => n + 1)), [id]);
  return [open, set];
}
