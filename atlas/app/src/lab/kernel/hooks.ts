import { createContext } from "preact";
import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from "preact/hooks";
import { useCardStore } from "../../cardstore";
import { useAsync, type Remote } from "../../hooks";
import type { Lang } from "../../contract";
import type { Loader } from "../../loader";
import { buildTree } from "../../tree";
import { Commands, type Command } from "./commands";
import { Journal, type Log } from "./journal";
import type { Words, World } from "./protocol";
import { trailOf } from "./trail";

export interface Kernel {
  loader: Loader;
  commands: Commands;
  journal: Journal;
  lang: Lang;
  /** one line at the bottom of the screen, read out politely; `undo` adds the button */
  toast: (text: string, undo?: boolean) => void;
}
export const KernelCtx = createContext<Kernel | null>(null);
export function useKernel(): Kernel {
  const k = useContext(KernelCtx);
  if (!k) throw new Error("KernelCtx missing");
  return k;
}

/** Interface words live beside the markup that uses them: `const l = useL(); l("关闭", "Close")` */
export function useL(): (zh: string, en: string) => string {
  const { lang } = useKernel();
  return useCallback((zh, en) => (lang === "en" ? en : zh), [lang]);
}
export const pick = (w: Words, lang: Lang): string => w[lang];

export function useLog(): Log {
  const { journal } = useKernel();
  const [log, set] = useState(journal.get);
  useEffect(() => (set(journal.get()), journal.subscribe(() => set(journal.get()))), [journal]);
  return log;
}

/** Commands exist while the component that offers them is mounted. `make` is re-run when `deps` change, before the next
 * paint (a layout effect): a second key pressed in the same frame must meet the new state, not the old one. */
export function useCommands(make: () => Command[], deps: unknown[]): void {
  const { commands } = useKernel();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => commands.add(make()), [commands, ...deps]);
}

/** The subject in view; a failed one can be asked for again. */
export type Subject = Remote<World> & { again?: () => void };

export function useWorld(loader: Loader, domainId: string | null): Subject | null {
  const [doc, again] = useAsync(() => (domainId ? loader.domain(domainId) : new Promise<never>(() => {})), [loader, domainId]);
  const tree = useMemo(() => (doc.status === "ok" && doc.data.id === domainId ? buildTree(doc.data.nodes) : null), [doc, domainId]);
  const d = doc.status === "ok" && doc.data.id === domainId ? doc.data : null;
  const store = useCardStore(loader, domainId ?? "", tree, d?.card_files, d?.card_where, d?.card_find);
  // names of every card, as soon as the subject is open: maps draw them, the palette finds them
  const root = tree?.roots[0]?.id;
  useEffect(() => void (root && store.requestRows(root)), [root, store.requestRows]);
  return useMemo(() => {
    if (!domainId) return null;
    if (doc.status === "error") return { ...doc, again };
    if (!d || !tree) return { status: "loading" };
    return {
      status: "ok",
      data: {
        id: d.id,
        title: d.title,
        doc: d,
        tree,
        trail: trailOf(tree),
        names: (n) => (store.state(n) === "ok" ? (store.index.byNode.get(n) ?? []) : null),
        cards: (n) => (store.bodyState(n) === "ok" ? (store.bodies.byNode.get(n) ?? []) : store.bodyState(n) === "error" ? store.bodyError(n)! : null),
        warm: store.requestNode,
        retry: store.retryNode,
      },
    };
  }, [domainId, doc, again, d, tree, store.index, store.bodies, store.state, store.bodyState, store.bodyError, store.requestNode, store.retryNode]);
}
