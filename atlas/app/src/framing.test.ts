import { describe, expect, it } from "vitest";
import { MARGIN, MAX_SCALE, MIN_SCALE, fitScale, frameFor, locate, union, type Box, type MData } from "./framing";

const box = (x: number, y: number, width = 100, height = 20): Box => ({ x, y, width, height });
const view = { width: 1000, height: 600 };

describe("frameFor", () => {
  it("takes the whole map when it is readable at once, never above scale 1", () => {
    const f = frameFor({ whole: box(0, 0, 400, 300), node: box(200, 100), parent: box(0, 100), siblings: [] }, view);
    expect(f.mode).toBe("whole");
    expect(f.k).toBe(MAX_SCALE);
    expect([f.cx, f.cy]).toEqual([200, 150]);
  });

  it("frames the node, its parent and its siblings when they fit at 0.8 or more", () => {
    const g = { whole: box(0, 0, 3000, 4000), node: box(500, 1000), parent: box(200, 1100), siblings: [box(500, 1030), box(500, 1200)] };
    const f = frameFor(g, view);
    expect(f.mode).toBe("family");
    const u = union([g.node, g.parent, ...g.siblings]);
    expect(f.k).toBeGreaterThanOrEqual(MIN_SCALE);
    expect(f.k).toBeLessThanOrEqual(MAX_SCALE);
    // the framed boxes sit inside the view at that scale, margin included
    expect(u.width * f.k + 2 * MARGIN).toBeLessThanOrEqual(view.width + 1e-6);
    expect(u.height * f.k + 2 * MARGIN).toBeLessThanOrEqual(view.height + 1e-6);
    expect([f.cx, f.cy]).toEqual([u.x + u.width / 2, u.y + u.height / 2]);
  });

  it("frames only the node and its parent when the siblings would need a scale below 0.8", () => {
    // forty cards, 28 px apart: 1120 px tall, the view is 600
    const sibs = Array.from({ length: 40 }, (_, i) => box(500, 1000 + i * 28));
    const g = { whole: box(0, 0, 3000, 4000), node: box(500, 1500), parent: box(200, 1500), siblings: sibs };
    const f = frameFor(g, view);
    expect(f.mode).toBe("pair");
    expect(f.k).toBeGreaterThanOrEqual(MIN_SCALE);
    const u = union([g.node, g.parent]);
    expect(u.height * f.k + 2 * MARGIN).toBeLessThanOrEqual(view.height);
  });

  it("falls back to the node alone, at 0.8 at least, when even the parent is too far", () => {
    const g = { whole: box(0, 0, 5000, 5000), node: box(1500, 100), parent: box(100, 2500), siblings: [] };
    const f = frameFor(g, view);
    expect(f.mode).toBe("node");
    expect(f.k).toBeGreaterThanOrEqual(MIN_SCALE);
    expect(f.k).toBeLessThanOrEqual(MAX_SCALE);
    expect([f.cx, f.cy]).toEqual([1550, 110]);
  });

  it("a top-level node has no parent: the family step is skipped", () => {
    const f = frameFor({ whole: box(0, 0, 9000, 9000), node: box(10, 10), parent: null, siblings: [box(10, 40)] }, view);
    expect(f.mode).toBe("node");
  });

  it("fitScale leaves the margin on both axes", () => {
    expect(fitScale(box(0, 0, 944, 100), view)).toBeCloseTo(1, 5);
    expect(fitScale(box(0, 0, 100, 544), view)).toBeCloseTo(1, 5);
  });
});

describe("locate", () => {
  const r = (x: number, y: number): { rect: Box } => ({ rect: box(x, y) });
  const tree: MData = {
    state: r(0, 0),
    children: [
      {
        payload: { nid: "a" },
        state: r(120, 0),
        children: [
          { payload: { cid: "c1" }, state: r(240, 0) },
          { payload: { cid: "c2" }, state: r(240, 30) },
          { payload: { nid: "a.x" }, state: r(240, 60) },
          { payload: { nid: "a.y" }, state: r(240, 90) },
        ],
      },
      { payload: { nid: "b" }, state: r(120, 200) },
    ],
  };
  it("a node: its parent and the other nodes under that parent, no cards", () => {
    const g = locate(tree, { nid: "a.x" })!;
    expect(g.parent).toEqual(box(120, 0));
    expect(g.siblings).toEqual([box(240, 90)]);
  });
  it("a card: its leaf and the other cards of that leaf", () => {
    const g = locate(tree, { cid: "c1" })!;
    expect(g.parent).toEqual(box(120, 0));
    expect(g.siblings).toEqual([box(240, 30)]);
  });
  it("a top-level node hangs from the domain's title", () => {
    const g = locate(tree, { nid: "b" })!;
    expect(g.parent).toEqual(box(0, 0));
    expect(g.siblings).toEqual([box(120, 0)]);
  });
  it("is null for a selection that is not drawn", () => {
    expect(locate(tree, { nid: "zzz" })).toBeNull();
  });
});
