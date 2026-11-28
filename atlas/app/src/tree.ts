import type { NodeDoc } from "./contract";

export interface TNode extends NodeDoc {
  kids: TNode[];
  /** 0 for a top-level branch */
  level: number;
}

export interface Tree {
  roots: TNode[];
  byId: Map<string, TNode>;
}

export function buildTree(nodes: NodeDoc[]): Tree {
  const byId = new Map<string, TNode>();
  for (const n of nodes) byId.set(n.id, { ...n, kids: [], level: 0 });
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

export function search(tree: Tree, query: string): SearchResult {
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

/** Rows a tree table would draw, given which nodes are open. */
export function visibleRows(tree: Tree, open: Set<string>): TNode[] {
  const rows: TNode[] = [];
  const walk = (xs: TNode[]) =>
    xs.forEach((x) => {
      rows.push(x);
      if (open.has(x.id)) walk(x.kids);
    });
  walk(tree.roots);
  return rows;
}
