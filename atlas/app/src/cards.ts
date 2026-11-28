import type { CardFind, CardLine } from "./contract";
import type { Tree, TNode } from "./tree";

export const LABEL_MAX = 36;

const plain = (s: string): string =>
  s
    .replace(/\{\{c\d+::(.*?)(?:::.*?)?\}\}/g, "$1") // cloze: show the answer text in place
    .replace(/<[^>]+>/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#*`>_|~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** A card's name in the map and the table: the bold title that opens the question, else the first line of plain text. */
export function cardLabel(card: Pick<CardLine, "id" | "q" | "label">): string {
  if (card.label) return card.label; // the export names cards; deriving one is for older data
  const q = card.q ?? "";
  const bold = /^\s*(?:\*\*(.+?)\*\*|__(.+?)__|<(?:b|strong)>(.+?)<\/(?:b|strong)>)/s.exec(q);
  const first = q.split("\n").map(plain).find(Boolean) ?? "";
  const text = plain(bold ? (bold[1] ?? bold[2] ?? bold[3] ?? "") : first) || first;
  const chars = Array.from(text);
  return chars.length > LABEL_MAX ? chars.slice(0, LABEL_MAX - 1).join("") + "…" : text || card.id;
}

/** Cards that sit on this node itself, not on a node below it (the export counts a branch's cards as the sum). */
export function ownCards(n: TNode): number {
  return Math.max(0, n.cards - n.kids.reduce((a, k) => a + k.cards, 0));
}

/** The top-level branch a node belongs to; cards load per branch when the index lists branch files. */
export function branchOf(tree: Tree, id: string): string {
  let cur = tree.byId.get(id);
  const seen = new Set<string>();
  while (cur?.parent && !seen.has(cur.id)) {
    seen.add(cur.id);
    const p = tree.byId.get(cur.parent);
    if (!p) break;
    cur = p;
  }
  return cur?.id ?? id;
}

export interface CardIndex {
  byNode: Map<string, CardLine[]>;
  byId: Map<string, CardLine>;
}

const stepOrder = (a: CardLine, b: CardLine) => (a.step ?? 1e9) - (b.step ?? 1e9);

export function indexCards(lists: CardLine[][]): CardIndex {
  const byNode = new Map<string, CardLine[]>();
  const byId = new Map<string, CardLine>();
  for (const list of lists)
    for (const c of list) {
      if (byId.has(c.id)) continue;
      byId.set(c.id, c);
      const at = byNode.get(c.node);
      if (at) at.push(c);
      else byNode.set(c.node, [c]);
    }
  // a stable sort keeps file order among cards with the same step
  for (const list of byNode.values()) list.sort(stepOrder);
  return { byNode, byId };
}

/** A row's worth of a card: id, node and label from the find index; no text (`q`, `a` stay empty until the body is read). */
export const stubOf = ([id, node, label]: CardFind): CardLine => ({ schema: "trellis.card/1", id, node, type: "qa", step: null, label, q: "", a: "", tags: [] });

/** The list (find index) with each entry replaced by its body once that has been read; bodies the list lacks still count. */
export function mergeCards(find: CardFind[] | null, bodies: CardIndex): CardIndex {
  if (!find) return bodies;
  const byNode = new Map<string, CardLine[]>();
  const byId = new Map<string, CardLine>();
  const add = (c: CardLine) => {
    if (byId.has(c.id)) return;
    byId.set(c.id, c);
    const at = byNode.get(c.node);
    if (at) at.push(c);
    else byNode.set(c.node, [c]);
  };
  // find.json is written in study order: its order stands, so a row never moves when its text arrives (a stub has no
  // step and would sort last); a body the list lacks (an older list) follows in step order
  for (const f of find) add(bodies.byId.get(f[0]) ?? stubOf(f));
  const extra = [...bodies.byId.values()].filter((c) => !byId.has(c.id)).sort(stepOrder);
  for (const c of extra) add(c);
  return { byNode, byId };
}

export const EMPTY_CARDS: CardIndex = { byNode: new Map(), byId: new Map() };

/** Sibling cards that all open with the same short lead ("必知数字 · ", "Kafka：") repeat what their node already says:
 * a row drops it (the full label stays in the row's title). Empty when the cards do not all share one. */
export function sharedLead(labels: string[]): string {
  if (labels.length < 2) return "";
  const m = /^(.{1,24}?(?: · |：|｜))/.exec(labels[0] ?? "");
  const lead = m?.[1] ?? "";
  return lead && labels.every((l) => l.startsWith(lead) && l.length > lead.length) ? lead : "";
}

export const rowLabel = (label: string, lead: string): string => (lead && label.startsWith(lead) ? label.slice(lead.length) : label);
