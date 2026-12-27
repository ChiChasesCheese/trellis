import { describe, expect, it } from "vitest";
import type { NodeDoc } from "../../../contract";
import { buildTree } from "../../../tree";
import { extentOf, setSheet } from "./flow";
import { COL, emsOf, FOOT, HEAD, layPlate, rowsFor, shortTitle } from "./plate";

const subject = (id: string, leaves: number, branches: number) => ({ id, title: id, nodes: leaves + branches, leaves });
const many = Array.from({ length: 27 }, (_, i) => subject(`s${i}`, 20 + ((i * 97) % 400), 4 + (i % 9)));

/** `branches` branches with `each` leaves; `deep` puts the leaves one level further down */
const treeOf = (branches: number, each: number, deep = false) => {
  const nodes: NodeDoc[] = [];
  const add = (id: string, parent: string | null, cards: number) =>
    nodes.push({ id, parent, title: id, summary: "", core: false, requires: [], depth: 0, order: nodes.length, cards, studied: 1, reach: null, level: null, hold: null, flags: [], readings: [], seen: ["x"] });
  for (let b = 0; b < branches; b++) {
    add(`b${b}`, null, each * 5);
    if (deep) add(`b${b}.m`, `b${b}`, each * 5);
    for (let i = 0; i < each; i++) add(`b${b}.${i}`, deep ? `b${b}.m` : `b${b}`, 5);
  }
  return buildTree(nodes);
};

describe("the sheet", () => {
  it("long names (English ones) are cut short rather than breaking the sheet into one long column", () => {
    const named = many.map((d, i) => ({ ...d, leaves: i % 3 ? d.leaves : 15, title: `Human nature and the decisions people make, volume ${i}` }));
    for (const aspect of [1.75, 0.7]) {
      const p = layPlate(named, aspect);
      expect(new Set(p.blocks.map((b) => b.x)).size).toBeGreaterThan(2);
      expect(p.w / p.h).toBeGreaterThan(aspect * 0.55);
    }
  });
  for (const aspect of [1.75, 0.85])
    it(`gives every subject its own place at aspect ${aspect}`, () => {
      const p = layPlate(many, aspect);
      expect(p.blocks.map((b) => b.id)).toEqual(many.map((d) => d.id));
      for (const b of p.blocks) {
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.x + b.cols * COL).toBeLessThanOrEqual(p.w + 1);
        expect(b.y + HEAD + b.rows).toBeLessThanOrEqual(p.h + 1e-6);
        expect(b.rows).toBeGreaterThanOrEqual(rowsFor(many.find((d) => d.id === b.id)!, b.cols) - 1e-6);
      }
      for (const a of p.blocks)
        for (const b of p.blocks)
          if (a !== b) {
            const apart = a.x + a.cols * COL <= b.x || b.x + b.cols * COL <= a.x || a.y + HEAD + a.rows + FOOT <= b.y + 1e-6 || b.y + HEAD + b.rows + FOOT <= a.y + 1e-6;
            expect(apart, `${a.id} over ${b.id}`).toBe(true);
          }
    });
  it("does not depend on what is studied, and wastes little", () => {
    const p = layPlate(many, 1.75);
    const used = p.blocks.reduce((s, b) => s + rowsFor(many.find((d) => d.id === b.id)!, 1) * COL, 0);
    expect(used / (p.w * p.h)).toBeGreaterThan(0.6);
    expect(layPlate(many.map((d) => ({ ...d, studied: 99 })), 1.75)).toEqual(p);
  });
  it("works with one subject and with none", () => {
    expect(layPlate([subject("a", 3, 1)], 1.75).blocks).toHaveLength(1);
    expect(layPlate([], 1.75).blocks).toHaveLength(0);
  });
  it("names a subject by what comes before the colon or the brackets", () => {
    expect(shortTitle("Kubernetes：从零到 2026 实践")).toBe("Kubernetes");
    expect(shortTitle("算法知识树（灵神题单）")).toBe("算法知识树");
    expect(shortTitle("（草稿）")).toBe("（草稿）");
    expect(emsOf("系统ab")).toBeCloseTo(3.1);
  });
});

describe("a subject on the sheet", () => {
  const cases: [string, ReturnType<typeof treeOf>, { nodes: number; leaves: number }][] = [
    ["wide", treeOf(9, 80), { nodes: 729, leaves: 720 }],
    ["many small branches", treeOf(40, 2, true), { nodes: 160, leaves: 80 }],
    ["one leaf a branch", treeOf(12, 1), { nodes: 24, leaves: 12 }],
  ];
  for (const [name, tree, counts] of cases)
    it(`keeps every node inside its block, in order, without overlap: ${name}`, () => {
      for (const cols of [2, 5, 11]) {
        const rows = rowsFor({ id: "x", title: "x", ...counts }, cols);
        const b = { id: "x", x: 24, y: 7, cols, rows, used: rows };
        const s = setSheet("x", tree, b);
        expect(s.cells).toHaveLength(counts.nodes);
        let last = { x: -1, y: 0 };
        for (const c of s.cells) {
          expect(c.x + COL).toBeLessThanOrEqual(b.x + cols * COL + 1e-6);
          expect(c.y + c.h).toBeLessThanOrEqual(b.y + HEAD + b.rows + 1e-6);
          expect(c.x > last.x || (c.x === last.x && c.y >= last.y - 1e-6)).toBe(true);
          last = { x: c.x, y: c.y + c.h };
        }
      }
    });
  it("still places every node when the counts of the index are too small", () => {
    const s = setSheet("x", treeOf(9, 30), { id: "x", x: 0, y: 0, cols: 3, rows: 4, used: 4 });
    expect(s.cells).toHaveLength(279);
  });
  it("finds the box around a branch", () => {
    const s = setSheet("x", treeOf(2, 3), { id: "x", x: 0, y: 0, cols: 2, rows: 8, used: 8 });
    const e = extentOf(s, "b0")!;
    for (const id of ["b0", "b0.0", "b0.2"]) expect(s.byId.get(id)!.y).toBeGreaterThanOrEqual(e.y);
    expect(extentOf(s, "nope")).toBeNull();
  });
});
