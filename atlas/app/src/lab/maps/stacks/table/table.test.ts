import { describe, expect, it } from "vitest";
import { ownCards } from "../../../../cards";
import { buildTree } from "../../../../tree";
import { domains, lay, node, read, tree, trees } from "../testkit";
import { CELL, within, type Rect } from "./measure";
import { bandsOf } from "./sections";
import { layoutSubject } from "./subject";
import { layTable, orderOf, placeSubjects, shortTitle } from "./table";

const crosses = (a: Rect, b: Rect) => a.x < b.x + b.w - 1e-6 && b.x < a.x + a.w - 1e-6 && a.z < b.z + b.d - 1e-6 && b.z < a.z + a.d - 1e-6;
const pairs = <T,>(x: readonly T[]): [T, T][] => x.flatMap((a, i) => x.slice(i + 1).map((b): [T, T] => [a, b]));

describe("what lies in a subject", () => {
  it("lists every leaf, and a branch only when cards sit on the branch itself", () => {
    const t = buildTree([node("a", null, 5), node("a1", "a", 3), node("a2", "a", 0)]);
    expect(bandsOf(t)[0]!.sections[0]!.stacks.map((s) => [s.id, s.cards])).toEqual([["a", 2], ["a1", 3], ["a2", 0]]);
  });
  it("puts a branch's leaves before its deeper branches", () => {
    const t = buildTree([node("a", null, 3), node("b", "a", 1), node("b1", "b", 1), node("a1", "a", 2)]);
    expect(bandsOf(t)[0]!.sections.map((s) => s.id)).toEqual(["a", "b"]);
  });
  it("counts the cards of the library once each", () => {
    for (const [id, t] of trees) {
      const stacks = read.get(id)!.flatMap((b) => b.sections.flatMap((s) => s.stacks));
      expect(stacks.reduce((a, s) => a + s.cards, 0)).toBe([...t.byId.values()].reduce((a, n) => a + ownCards(n), 0));
    }
  });
});

describe.each([1.22, 0.3])("the table at aspect %f", (aspect) => {
  const table = lay(aspect);
  it("gives every subject a mat of its own", () => {
    for (const [a, b] of pairs(table.subjects)) expect(crosses(a.rect, b.rect), `${a.id} ${b.id}`).toBe(false);
    for (const s of table.subjects) expect(within(table.bounds, s.rect.x, s.rect.z)).toBe(true);
  });
  it("keeps every stack on its mat, in a cell of its own, and sections apart", () => {
    for (const s of table.subjects) {
      const l = s.layout!;
      const cells = l.stacks.map((k) => ({ x: k.x - CELL.w / 2, z: k.z - CELL.d / 2, w: CELL.w, d: CELL.d }));
      for (const c of cells) expect(c.x >= s.rect.x && c.x + c.w <= s.rect.x + s.rect.w && c.z + c.d <= s.rect.z + s.rect.d).toBe(true);
      expect(pairs(cells).some(([a, b]) => crosses(a, b))).toBe(false);
      expect(pairs(l.sections).some(([a, b]) => crosses(a, b))).toBe(false);
    }
  });
  it("lays sections out in teaching order: along a shelf, then down", () => {
    for (const s of table.subjects) {
      const at = s.layout!.sections;
      at.slice(1).forEach((x, i) => expect(x.z > at[i]!.z || x.x > at[i]!.x, x.id).toBe(true));
    }
  });
});

describe("places that stay", () => {
  it("puts a subject in its final place before its file has arrived", () => {
    const before = layTable(domains, new Map(), 1.22).subjects.map((s) => s.rect);
    const some = layTable(domains, new Map([["s1", read.get("s1")!]]), 1.22).subjects.map((s) => s.rect);
    expect(some).toEqual(before);
  });
  it("makes room when a tree needs more than its counts promise", () => {
    const flat = bandsOf(tree("x", 40, 1)); // forty names for forty leaves
    const short = domains.map((d) => (d.id === "s5" ? { ...d, nodes: 2, leaves: 1 } : d));
    const t = layTable(short, new Map([["s5", flat]]), 1.22).subjects.find((s) => s.id === "s5")!;
    expect(t.layout!.used).toBeLessThanOrEqual(t.rect.d + 0.01);
  });
  it("changes the order only when a subject has doubled", () => {
    expect(orderOf([{ nodes: 40 }, { nodes: 300 }, { nodes: 45 }])).toEqual([1, 0, 2]);
    expect(orderOf([{ nodes: 40 }, { nodes: 300 }, { nodes: 63 }])).toEqual([1, 0, 2]);
  });
  it("lays an empty library and an empty subject without falling over", () => {
    expect(placeSubjects([], 1).subjects).toEqual([]);
    expect(layoutSubject([], { x: 0, z: 0, w: 10, d: 10 }).stacks).toEqual([]);
  });
  it("names a subject by what stands before the explanation", () => {
    expect(shortTitle("系统设计：从需求到方案")).toBe("系统设计");
    expect(shortTitle("（无题）")).toBe("（无题）");
  });
});
