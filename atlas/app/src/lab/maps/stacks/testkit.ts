// A made-up library for the tests: subjects of very different sizes, some empty places, long and short names.
import type { IndexDomain, NodeDoc } from "../../../contract";
import { buildTree, type Tree } from "../../../tree";
import { bandsOf, type Band } from "./table/sections";
import { layTable, type Table } from "./table/table";

export const node = (id: string, parent: string | null, cards: number, more: Partial<NodeDoc> = {}): NodeDoc => ({
  id, parent, title: id, summary: "", core: false, requires: [], depth: 0, order: 0, cards, studied: 0, reach: 0, level: 0, hold: null, flags: [], readings: [], ...more,
});

/** `branches` top branches of `leaves` leaves; every third branch has a level more. Leaf k holds k % 7 cards. */
export function tree(prefix: string, branches: number, leaves: number): Tree {
  const out: NodeDoc[] = [];
  for (let b = 0; b < branches; b++) {
    const id = `${prefix}${b}`;
    const kids: NodeDoc[] = [];
    for (let k = 0; k < leaves; k++) {
      const under = b % 3 === 2 && k >= leaves / 2 ? `${id}.deep` : id;
      kids.push(node(`${id}.${k}`, under, k % 7, { title: k % 2 ? `分区副本与同步复制的取舍（replication trade-offs）${k}` : `索引 ${k}`, studied: k % 7 ? 1 : 0, flags: k === 3 ? ["weak"] : [] }));
    }
    const sum = (list: NodeDoc[]) => list.reduce((a, n) => a + n.cards, 0);
    const deep = kids.filter((n) => n.parent !== id);
    out.push(node(id, null, sum(kids), { title: `第${b}部分：名字` }), ...kids.filter((n) => n.parent === id));
    if (deep.length) out.push(node(`${id}.deep`, id, sum(deep), { title: "更深的一层" }), ...deep);
  }
  return buildTree(out);
}
const sizes = [[14, 22], [9, 9], [6, 6], [3, 5], [2, 4], [1, 1], [5, 12], [4, 7]] as const;
export const trees = new Map<string, Tree>(sizes.map(([b, l], i) => [`s${i}`, tree(`n${i}-`, b, l)]));
export const read = new Map<string, Band[]>([...trees].map(([id, t]) => [id, bandsOf(t)]));
export const domains: IndexDomain[] = [...trees].map(([id, t]) => {
  const all = [...t.byId.values()];
  return { id, title: `学科 ${id}：说明`, lang: "zh", nodes: all.length, leaves: all.filter((n) => !n.kids.length).length, cards: t.roots.reduce((a, r) => a + r.cards, 0), studied: 3, reach: 0, level: 0, hold: null, weak: [], uncovered: [] };
});
export const lay = (aspect = 1.22): Table => layTable(domains, read, aspect);
