import { cardLabel, ownCards, type CardIndex } from "./cards";
import type { CardFind, CardLine, NodeDoc } from "./contract";

export interface TNode extends NodeDoc {
  kids: TNode[];
  /** 0 for a top-level branch */
  level: number;
  /** `seen` as a set; null when the Snapshot does not say which cards are studied */
  seenIds: Set<string> | null;
}

export interface Tree {
  roots: TNode[];
  byId: Map<string, TNode>;
}

export function buildTree(nodes: NodeDoc[]): Tree {
  const byId = new Map<string, TNode>();
  for (const n of nodes) byId.set(n.id, { ...n, kids: [], level: 0, seenIds: Array.isArray(n.seen) ? new Set(n.seen) : null });
  const roots: TNode[] = [];
  for (const n of nodes) {
    const t = byId.get(n.id)!;
    const p = n.parent ? byId.get(n.parent) : undefined;
    (p ? p.kids : roots).push(t);
  }
  const mark = (xs: TNode[], level: number) => xs.forEach((x) => ((x.level = level), mark(x.kids, level + 1)));
  mark(roots, 0);
  return { roots, byId };
}

/** Whether a card on `n` has been studied; null when the Snapshot does not say (no Snapshot, or an older one). */
export const cardSeen = (n: TNode | null | undefined, cardId: string): boolean | null => (n?.seenIds ? n.seenIds.has(cardId) : null);

/** Ancestors, nearest parent first, by following `parent` (ids need not share a prefix). */
export function ancestors(tree: Tree, id: string): TNode[] {
  const out: TNode[] = [];
  let cur = tree.byId.get(id);
  const seen = new Set<string>();
  while (cur?.parent && !seen.has(cur.id)) {
    seen.add(cur.id);
    cur = tree.byId.get(cur.parent);
    if (cur) out.push(cur);
  }
  return out;
}

/** "Expand N layers" counts the domain as layer 1: N=2 shows the top-level branches only, N=3 their children. */
export const openByDepth = (level: number, depth: number): boolean => level < depth - 2;

export interface SearchResult {
  hits: Set<string>;
  open: Set<string>;
}

/** Node titles, and card titles once cards are loaded (`cards` is null while the card level is hidden). */
/** Nodes by title; cards by label, from the cards loaded so far and from the domain's find index (every card). */
export function search(tree: Tree, query: string, cards?: CardIndex | null, find?: CardFind[] | null): SearchResult {
  const q = query.trim().toLowerCase();
  const hits = new Set<string>();
  const open = new Set<string>();
  if (!q) return { hits, open };
  for (const n of tree.byId.values()) {
    if (n.title.toLowerCase().includes(q)) {
      hits.add(n.id);
      for (const a of ancestors(tree, n.id)) open.add(a.id);
    }
  }
  const hitCard = (id: string, node: string) => {
    hits.add(id);
    open.add(node);
    for (const a of ancestors(tree, node)) open.add(a.id);
  };
  if (cards)
    for (const c of cards.byId.values()) if (tree.byId.has(c.node) && cardLabel(c).toLowerCase().includes(q)) hitCard(c.id, c.node);
  if (find) for (const [id, node, label] of find) if (tree.byId.has(node) && label.toLowerCase().includes(q)) hitCard(id, node);
  return { hits, open };
}

/** The ids shown open: by depth, plus the path to the selected node; a search replaces the depth rule. */
export function openSet(tree: Tree, depth: number, selected: string | null, found: SearchResult | null): Set<string> {
  const out = new Set<string>();
  if (found && found.hits.size) found.open.forEach((id) => out.add(id));
  else for (const n of tree.byId.values()) if (n.kids.length && openByDepth(n.level, depth)) out.add(n.id);
  if (selected) for (const a of ancestors(tree, selected)) out.add(a.id);
  return out;
}

/** What the card level needs to know: whether it is on, the cards loaded so far, and how loading is going. */
export interface CardLevel {
  on: boolean;
  index: CardIndex;
  state: (nodeId: string) => "idle" | "loading" | "error" | "ok";
}

export type Row =
  | { kind: "node"; n: TNode }
  | { kind: "card"; card: CardLine; level: number; n: TNode }
  | { kind: "note"; type: "wait" | "fail"; level: number; n: TNode };

/** A node folds open onto cards when the card level is on and cards sit on it. */
export const hasCardRows = (n: TNode, cl?: CardLevel): boolean => !!cl?.on && ownCards(n) > 0;

/** Rows a tree table would draw, given which nodes are open. A node's own cards come before its child nodes. */
export function visibleRows(tree: Tree, open: Set<string>, cl?: CardLevel): Row[] {
  const rows: Row[] = [];
  const walk = (xs: TNode[]) =>
    xs.forEach((x) => {
      rows.push({ kind: "node", n: x });
      if (!open.has(x.id)) return;
      if (hasCardRows(x, cl)) {
        const own = cl!.index.byNode.get(x.id);
        const st = cl!.state(x.id);
        if (own?.length) own.forEach((card) => rows.push({ kind: "card", card, level: x.level + 1, n: x }));
        else if (st === "error") rows.push({ kind: "note", type: "fail", level: x.level + 1, n: x });
        else if (st !== "ok") rows.push({ kind: "note", type: "wait", level: x.level + 1, n: x });
      }
      walk(x.kids);
    });
  walk(tree.roots);
  return rows;
}

const bare = (s: string) => s.replace(/[\s（）()、，,：:·.-]/g, "").toLowerCase();
/** A node's summary when it says something its title does not; many projected nodes repeat the title word for word. */
export const summaryOf = (n: { title: string; summary?: string | null }): string | null =>
  n.summary && bare(n.summary) !== bare(n.title) ? n.summary : null;
