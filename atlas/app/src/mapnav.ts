// The map as a tree to the keyboard: which labels are showing, in order, and where each key goes. Pure; MindMap.tsx
// puts the answers on the DOM.

/** A node of the map's data: `key` names its label across redraws. */
export interface NavData {
  payload?: { key?: string; fold?: number };
  children?: NavData[];
}

export interface Item {
  key: string;
  level: number;
  /** null for a node with nothing under it */
  expanded: boolean | null;
  parent: number;
  pos: number;
  size: number;
}

/** The labels that are showing, depth first; a folded node's children are not among them. */
export function treeItems(root: NavData): Item[] {
  const out: Item[] = [];
  const walk = (n: NavData, level: number, parent: number, pos: number, size: number) => {
    const kids = n.children ?? [];
    const open = kids.length > 0 && !n.payload?.fold;
    const at = out.push({ key: n.payload?.key ?? "", level, expanded: kids.length ? open : null, parent, pos, size }) - 1;
    if (open) kids.forEach((k, i) => walk(k, level + 1, at, i + 1, kids.length));
  };
  walk(root, 1, -1, 1, 1);
  return out;
}

export type Move = { to: number } | { toggle: number } | null;

/** The tree-view keys: up and down walk what shows, right opens or enters, left closes or leaves. */
export function step(items: Item[], at: number, key: string): Move {
  const item = items[at];
  if (!item) return null;
  const to = (i: number): Move => (i >= 0 && i < items.length && i !== at ? { to: i } : null);
  switch (key) {
    case "ArrowDown":
      return to(at + 1);
    case "ArrowUp":
      return to(at - 1);
    case "Home":
      return to(0);
    case "End":
      return to(items.length - 1);
    case "ArrowRight":
      return item.expanded === false ? { toggle: at } : item.expanded ? to(at + 1) : null;
    case "ArrowLeft":
      return item.expanded ? { toggle: at } : to(item.parent);
    default:
      return null;
  }
}
