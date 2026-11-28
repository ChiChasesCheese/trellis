import { cardLabel, type CardIndex } from "./cards";
import type { CardLine } from "./contract";
import { ancestors, type TNode, type Tree } from "./tree";

/** At most this many rows are drawn; the count line still says how many matched. */
export const RESULT_CAP = 200;

export type Hit =
  | { kind: "node"; n: TNode; path: string[] }
  | { kind: "card"; card: CardLine; n: TNode; path: string[] };

export interface ResultList {
  /** every match, nodes and cards */
  total: number;
  /** the rows to draw: nodes first, then cards, cut at the cap */
  rows: Hit[];
}

const pathOf = (tree: Tree, n: TNode): string[] => [...ancestors(tree, n.id).reverse().map((a) => a.title), n.title];

/** The results list of a query: nodes by title, then cards by label (the cards loaded or listed so far). A node whose
 * whole title is the query comes first, then titles that start with it, then the rest in the tree's order. */
export function searchList(tree: Tree, query: string, cards: CardIndex | null, cap = RESULT_CAP): ResultList {
  const q = query.trim().toLowerCase();
  if (!q) return { total: 0, rows: [] };
  const rank = (t: string) => (t === q ? 0 : t.startsWith(q) ? 1 : 2);
  const nodes: { n: TNode; r: number; i: number }[] = [];
  let i = 0;
  for (const n of tree.byId.values()) {
    const t = n.title.toLowerCase();
    if (t.includes(q)) nodes.push({ n, r: rank(t), i: i++ });
  }
  nodes.sort((a, b) => a.r - b.r || a.i - b.i);
  const found: Hit[] = nodes.map(({ n }) => ({ kind: "node", n, path: pathOf(tree, n).slice(0, -1) }));
  if (cards)
    for (const c of cards.byId.values()) {
      const n = tree.byId.get(c.node);
      if (n && cardLabel(c).toLowerCase().includes(q)) found.push({ kind: "card", card: c, n, path: pathOf(tree, n) });
    }
  return { total: found.length, rows: found.slice(0, cap) };
}

/** `text` cut into the parts that match `query` (case-insensitive) and the parts between. */
export function splitMatch(text: string, query: string): { t: string; m: boolean }[] {
  const q = query.trim().toLowerCase();
  if (!q) return [{ t: text, m: false }];
  const low = text.toLowerCase();
  const out: { t: string; m: boolean }[] = [];
  let at = 0;
  for (;;) {
    const j = low.indexOf(q, at);
    if (j < 0) break;
    if (j > at) out.push({ t: text.slice(at, j), m: false });
    out.push({ t: text.slice(j, j + q.length), m: true });
    at = j + q.length;
  }
  if (at < text.length) out.push({ t: text.slice(at), m: false });
  return out.length ? out : [{ t: text, m: false }];
}
