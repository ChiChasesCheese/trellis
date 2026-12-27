import { useEffect, useMemo, useState } from "preact/hooks";
import { ancestors, openSet, type Tree } from "../tree";

const NONE = new Set<string>();

/** Which branches are unfolded: by depth and by the selection, then by what the reader opened or closed by hand. */
export function useOpenNodes(domainId: string, tree: Tree | null, depth: number, selected: string | null, cardNode: string | null) {
  // what the reader opened or closed by hand, kept as intent (open / closed), not as a flip of the default: a flip
  // undid itself the moment the default caught up (select a node under a branch opened by hand, and it closed)
  const [over, setOver] = useState<Map<string, boolean>>(new Map());
  const base = useMemo(() => {
    if (!tree) return NONE;
    const o = openSet(tree, depth, selected, null);
    if (cardNode) o.add(cardNode); // a selected card is seen inside its node
    return o;
  }, [tree, depth, selected, cardNode]);
  const open = useMemo(() => {
    const o = new Set(base);
    over.forEach((isOpen, x) => (isOpen ? o.add(x) : o.delete(x)));
    return o;
  }, [base, over]);
  useEffect(() => setOver(new Map()), [domainId, depth]);
  // a new selection is brought into view: a branch closed by hand reopens when something inside it is selected, and
  // can be closed again afterwards (the base already holds the selection's path; only a closing intent hides it)
  useEffect(() => {
    if (!tree || !selected) return;
    const path = [...ancestors(tree, selected).map((a) => a.id), ...(cardNode ? [cardNode] : [])];
    setOver((m) => {
      if (!path.some((x) => m.get(x) === false)) return m;
      const n = new Map(m);
      for (const x of path) if (n.get(x) === false) n.delete(x);
      return n;
    });
  }, [tree, selected, cardNode]);
  const toggle = (nid: string) =>
    setOver((m) => {
      const n = new Map(m);
      n.set(nid, !open.has(nid));
      return n;
    });
  return { open, toggle };
}
