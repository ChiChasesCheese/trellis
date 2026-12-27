import { describe, expect, it } from "vitest";
import { MARGIN, drawDuration, FIRST_MAX_SCALE, MAX_SCALE, MIN_LABEL_PX, MIN_SCALE, SMALLEST_FONT, fitScale, fitWhole, frameFor, locate, needsFrame, nudge, union, type Box, type MData } from "./framing";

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

describe("the readable floor, at every width", () => {
  const phone = { width: 390, height: 520 };
  it("the least scale keeps the smallest label at 11 px", () => {
    expect(MIN_SCALE * SMALLEST_FONT).toBeCloseTo(MIN_LABEL_PX, 9);
  });

  it("frameFor never goes below it: a family that would need 0.81 gives way to the pair", () => {
    const sibs = [box(300, 1000), box(300, 1490)]; // the family spans 510 px
    const g = { whole: box(0, 0, 3000, 4000), node: box(300, 1200), parent: box(100, 1200), siblings: sibs };
    const f = frameFor(g, { width: 1000, height: 470 }); // (470 - 56) / 510 = 0.812
    expect(f.mode).not.toBe("family");
    expect(f.k).toBeGreaterThanOrEqual(MIN_SCALE - 1e-9);
  });

  it("the whole map: a small one is enlarged, at most to 1.5", () => {
    expect(fitWhole(box(0, 0, 200, 100), view).k).toBe(FIRST_MAX_SCALE);
    expect(fitWhole(box(0, 0, 300, 300), phone).k).toBeCloseTo((phone.width - 2 * MARGIN) / 300, 6);
  });

  it("a map too big to read at once starts at the floor, root at the stage's left, on a desktop as on a phone", () => {
    const big = box(10, 20, 2000, 3000);
    const root = box(10, 400, 100, 20);
    for (const v of [view, phone]) {
      const f = fitWhole(big, v, root);
      expect(f.k).toBeCloseTo(MIN_SCALE, 9);
      expect(v.width / 2 - (f.cx - big.x) * f.k).toBeCloseTo(MARGIN, 6);
      expect(f.cy).toBe(410);
    }
  });

  it("a map that is only wide keeps its middle height", () => {
    const wide = box(0, 0, 3000, 200);
    expect(fitWhole(wide, view, box(0, 0, 10, 10)).cy).toBe(100);
  });
});

describe("nudge", () => {
  const stage = { width: 800, height: 600 };
  it("leaves a box that is inside alone, and moves one that is not just inside the margin", () => {
    expect(nudge(box(100, 100), box(100, 100), stage)).toEqual({ dx: 0, dy: 0 });
    expect(nudge(box(-50, 590, 100, 20), box(0, 0), stage)).toEqual({ dx: MARGIN + 50, dy: 600 - MARGIN - 610 });
  });
  it("a box too big for the stage goes by its anchor", () => {
    expect(nudge(box(300, -500, 900, 2000), box(300, 100, 100, 20), stage)).toEqual({ dx: MARGIN - 300, dy: 300 - 110 });
  });
});

describe("needsFrame", () => {
  const n = (node: string, card = false) => ({ node, card });
  it("previous / next inside one node never re-pans", () => {
    expect(needsFrame(n("a", true), n("a", true))).toBe(false);
  });
  it("a different node does, and so does a card chosen on a node that was framed without its cards", () => {
    expect(needsFrame(n("a", true), n("b", true))).toBe(true);
    expect(needsFrame(n("a"), n("b"))).toBe(true);
    expect(needsFrame(n("a"), n("a", true))).toBe(true);
    expect(needsFrame(n("a", true), n("a"))).toBe(false);
  });
});

describe("drawDuration", () => {
  it("the first draw is instant (no fade of the connectors), later ones animate unless motion is reduced", () => {
    expect(drawDuration(true, false)).toBe(0);
    expect(drawDuration(false, false)).toBe(200);
    expect(drawDuration(false, true)).toBe(0);
  });
});
