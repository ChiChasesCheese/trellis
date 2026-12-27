import { describe, expect, it } from "vitest";
import type { NodeDoc } from "../../../contract";
import { buildTree } from "../../../tree";
import { hit, layMini, leavesOf, marks, windowed } from "./layout";

const doc = (id: string, parent: string | null, cards: number): NodeDoc => ({ id, parent, title: id, cards, total: cards, own_cards: cards }) as unknown as NodeDoc;
const tree = (branches: number, leaves: number, cards: number) =>
  buildTree([doc("top", null, 0), ...Array.from({ length: branches }, (_, b) => [doc(`b${b}`, "top", 0), ...Array.from({ length: leaves }, (_, i) => doc(`b${b}.${i}`, `b${b}`, cards))]).flat()]);

describe("locator picture", () => {
  it("draws the whole top branch when it fits, in teaching order, nothing overlapping", () => {
    const t = tree(4, 6, 12);
    const m = layMini(t, t.byId.get("b1.2")!, 184, 500);
    expect(m.of.id).toBe("top");
    expect(m.spots.map((s) => s.n.id)).toEqual(leavesOf(t.roots[0]!).map((n) => n.id));
    m.spots.forEach((s, i) => {
      const p = m.spots[i - 1];
      if (p && p.x === s.x) expect(s.y).toBeGreaterThan(p.y + p.h);
      expect(s.x + s.w).toBeLessThanOrEqual(184.01);
      expect(s.y + s.h).toBeLessThanOrEqual(500);
    });
  });
  it("falls back to a nearer branch, then to the leaves around you, and always holds you", () => {
    const wide = tree(30, 14, 10);
    expect(layMini(wide, wide.byId.get("b3.2")!, 184, 300).of.id).toBe("b3");
    const long = tree(1, 900, 10);
    const m = layMini(long, long.byId.get("b0.450")!, 184, 200);
    expect(m.spots.some((s) => s.n.id === "b0.450")).toBe(true);
    const huge = tree(1, 1, 9000);
    expect(layMini(huge, huge.byId.get("b0.0")!, 184, 200).spots).toHaveLength(1);
  });
  it("finds the card under the pointer", () => {
    const t = tree(2, 3, 12);
    const m = layMini(t, t.byId.get("b0.1")!, 184, 500);
    const s = m.spots[1]!;
    expect(hit(m, s.x + m.dx * 1.5, s.y + m.dy * 1.4)).toEqual({ spot: s, card: 11 });
    expect(hit(m, s.x + m.dx * 5.5, s.y + m.dy * 1.4)?.card).toBeNull();
    expect(hit(m, 5, 9999)).toBeNull();
    expect(marks(m, s, (i) => i < 3).match(/M/g)).toHaveLength(3);
  });
  it("keeps you in the strip at both ends", () => {
    const ls = leavesOf(tree(1, 100, 1).roots[0]!);
    for (const at of [0, 50, 99]) expect(windowed(ls, at, 48)).toContain(ls[at]);
    expect(windowed(ls, 99, 48)).toHaveLength(48);
  });
});
