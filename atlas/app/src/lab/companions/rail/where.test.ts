import { describe, expect, it } from "vitest";
import type { NodeDoc } from "../../../contract";
import { buildTree } from "../../../tree";
import { branchAround } from "./where";

const doc = (id: string, parent: string | null, cards: number): NodeDoc => ({ id, parent, title: id, summary: "", core: false, requires: [], depth: 0, order: 0, cards, studied: 0, reach: 0, level: 0, hold: null, flags: [], readings: [] });
const tree = (n: number, own = 0) => buildTree([doc("b", null, n * 2 + own), ...Array.from({ length: n }, (_, i) => doc(`l${i}`, "b", 2)), doc("empty", "b", 0)]);
const at = (t: ReturnType<typeof tree>, id: string) => {
  const w = branchAround(t, t.byId.get(id)!);
  return { ...w, parent: w.parent?.id ?? null, near: w.near.map((n) => n.id) };
};

describe("branchAround", () => {
  it("lists a short branch whole, without empty nodes", () => {
    expect(at(tree(3), "l1")).toEqual({ parent: "b", near: ["l0", "l1", "l2"], before: 0, after: 0, at: 2, of: 3 });
  });
  it("counts the branch's own overview cards as its first stop", () => {
    expect(at(tree(2, 3), "l0")).toMatchObject({ near: ["b", "l0", "l1"], at: 2, of: 3 });
  });
  it("cuts a long branch around the leaf", () => {
    const w = at(tree(30), "l10");
    expect(w.near).toEqual(["l8", "l9", "l10", "l11", "l12", "l13", "l14", "l15"]);
    expect([w.before, w.after]).toEqual([8, 14]);
  });
  it("never hides a single neighbour", () => {
    expect(at(tree(9), "l3")).toMatchObject({ before: 0, after: 0 });
  });
  it("keeps the window full at the end", () => {
    expect(at(tree(30), "l29").near).toHaveLength(8);
  });
  it("a top-level node sits among the other roots", () => {
    const t = buildTree([doc("a", null, 1), doc("b", null, 1)]);
    expect(branchAround(t, t.byId.get("a")!)).toMatchObject({ parent: null, at: 1, of: 2 });
  });
});
