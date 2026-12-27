import { useCallback, useState } from "preact/hooks";
import { ancestors } from "../../../tree";
import type { World } from "../../kernel/protocol";
import { ROOT } from "./twigs";

/** what was unfolded in each subject, for as long as the page is open: coming back finds the same map */
const kept = new Map<string, ReadonlySet<string>>();
/** a subject whose branches and leaves fit on a screen opens with its leaves */
const FEW = 64;

export function firstOpen(w: World): Set<string> {
  const out = new Set([ROOT]);
  const second = w.tree.roots.reduce((s, n) => s + Math.max(1, n.kids.length), 0);
  if (second <= FEW) w.tree.roots.forEach((n) => out.add(n.id));
  return out;
}
/** What is open: the way to the chosen node always is. */
export function useFolds(world: World | null, selected: string | null): [ReadonlySet<string>, (next: ReadonlySet<string>) => void] {
  const id = world?.id ?? "";
  const [, redraw] = useState(0);
  let open = kept.get(id) ?? (world ? firstOpen(world) : new Set([ROOT]));
  if (world && selected && world.tree.byId.has(selected)) {
    const way = ancestors(world.tree, selected).map((n) => n.id);
    if (way.some((k) => !open.has(k))) open = new Set([...open, ...way]);
  }
  if (kept.get(id) !== open) kept.set(id, open);
  const set = useCallback((next: ReadonlySet<string>) => (kept.set(id, next), redraw((n) => n + 1)), [id]);
  return [open, set];
}
