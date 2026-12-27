import { useCallback, useRef, useState } from "preact/hooks";
import { ancestors } from "../../../tree";
import type { World } from "../../kernel/protocol";
import type { Twig } from "./layout";
import { ROOT } from "./twigs";
import type { Pane } from "./useScroll";

/** what the reader has unfolded in each subject, for as long as the page is open: coming back finds the same map */
const kept = new Map<string, ReadonlySet<string>>();

/** Whether a stage is another stage, or the same one with a bar more or less over it. */
export const resized = (a: Pick<Pane, "w" | "h">, b: Pick<Pane, "w" | "h">): boolean => Math.abs(a.w - b.w) > b.w * 0.15 || Math.abs(a.h - b.h) > b.h * 0.2;

export interface Folds {
  open: ReadonlySet<string>;
  set: (next: ReadonlySet<string>) => void;
  /** as the subject opened: how tall rows stand follows from it, and stays while the reader folds */
  first: ReadonlySet<string>;
}
/** What is open: as `first` says until the reader folds something or goes somewhere folded; the way to the chosen node always is. */
export function useFolds(world: World | null, selected: string | null, root: Twig, pane: Pane, first: () => ReadonlySet<string>): Folds {
  const id = world?.id ?? "";
  const [, redraw] = useState(0);
  const made = useRef<{ root: Twig; pane: Pane; open: ReadonlySet<string>; first: ReadonlySet<string> } | null>(null);
  if (pane.h && (made.current?.root !== root || resized(pane, made.current.pane))) {
    const open = first();
    made.current = { root, pane, open, first: open };
  }
  let open = kept.get(id) ?? made.current?.open ?? new Set([ROOT]);
  if (world && made.current && selected && world.tree.byId.has(selected)) {
    const way = ancestors(world.tree, selected).map((n) => n.id);
    if (way.some((k) => !open.has(k))) {
      open = new Set([...open, ...way]);
      if (kept.has(id)) kept.set(id, open);
      else made.current.open = open;
    }
  }
  const set = useCallback((next: ReadonlySet<string>) => (kept.set(id, next), redraw((n) => n + 1)), [id]);
  return { open, set, first: made.current?.first ?? open };
}
