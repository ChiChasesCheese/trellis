import { describe, expect, it } from "vitest";
import { resized } from "./useFolds";
import { joint, layMind, parting, TALL, type Metrics, type Twig } from "./layout";
import { firstOpen, fits, rowsIn, widest } from "./firstOpen";
import { relevel, stepFrom, unfoldUnder } from "./nav";

const twig = (key: string, kids: Twig[] = [], kind: Twig["kind"] = kids.length ? "branch" : "leaf"): Twig => ({ key, kind, title: key, kids: () => kids, count: kids.length, cards: 0, seen: 0, weight: kids.reduce((n, k) => n + 1 + k.weight, 0) });
const card = (k: string) => twig(k, [], "card");
const leafA = twig("a1", [card("c1"), card("c2")], "leaf");
const root = twig("root", [twig("a", [leafA, twig("a2")]), twig("b", [twig("b1"), twig("b2"), twig("b3")])], "root");
const m: Metrics = { width: (t) => t.title.length * 10, max: { root: 300, subject: 300, branch: 200, leaf: 200, card: 300 }, gutter: 40 };
const draw = (...open: string[]) => layMind(root, (k) => open.includes(k), m);

describe("mind map layout", () => {
  it("never lets two titles of a column touch", () => {
    const pic = draw("root", "a", "b", "a1");
    for (const p of pic.items)
      for (const q of pic.items) if (p !== q && p.depth === q.depth) expect(Math.abs(p.y - q.y)).toBeGreaterThanOrEqual(Math.min(TALL[p.t.kind], TALL[q.t.kind]) - 0.01);
  });
  it("sets a parent level with the middle of its children, in the column before them", () => {
    const pic = draw("root", "b");
    const [b, b1, b3] = ["b", "b1", "b3"].map((k) => pic.byKey.get(k)!);
    expect(b!.y).toBeCloseTo((b1!.y + b3!.y) / 2);
    expect(b1!.x).toBe(b!.x + b!.w + 40);
    expect(pic.byKey.has("a1")).toBe(false);
  });
  it("lays out a thousand open nodes well inside a frame", () => {
    const big = twig("root", Array.from({ length: 10 }, (_, i) => twig(`${i}`, Array.from({ length: 100 }, (_, j) => twig(`${i}.${j}`)))), "root");
    const t = performance.now();
    expect(layMind(big, () => true, m).items).toHaveLength(1011);
    expect(performance.now() - t).toBeLessThan(16);
  });
});

describe("both sides", () => {
  const wide = twig("root", ["a", "b", "c", "d"].map((k) => twig(k, [1, 2, 3].map((i) => twig(k + i)))), "root");
  const pic = layMind(wide, (k) => k === "root" || k === "a" || k === "d", m, true);
  const at = (k: string) => pic.byKey.get(k)!;
  it("grows the first half right and the rest left, away from the root", () => {
    expect(["a", "b", "c", "d"].map((k) => at(k).side)).toEqual([1, 1, -1, -1]);
    expect(at("a1").x).toBeGreaterThan(at("a").x + at("a").w);
    expect(at("d1").x + at("d1").w).toBeLessThan(at("d").x);
    expect(at("d").x + at("d").w).toBeLessThan(at("root").x);
    expect(Math.min(...pic.items.map((p) => p.x))).toBeGreaterThanOrEqual(0);
  });
  it("keeps a branch on its side whatever is open", () => {
    const kids = wide.kids();
    expect(parting(kids)).toBe(2);
    expect(layMind(wide, () => true, m, true).byKey.get("c")!.side).toBe(-1);
  });
  it("mirrors the keys", () => {
    expect(stepFrom(pic, "d", "left")).toEqual({ to: "d2" });
    expect(stepFrom(pic, "d", "right")).toEqual({ to: "root" });
    expect(stepFrom(pic, "c", "left")).toEqual({ open: "c" });
    expect("to" in (stepFrom(pic, "root", "left") as object)).toBe(true);
    expect(stepFrom(pic, "b", "down")).toBeNull();
  });
});

describe("many children", () => {
  it("hang from one upright line instead of a fan of bends", () => {
    const at = (y: number) => joint({ x: 0, y: 100, w: 50 }, { x: 94, y, w: 40 }, 1, 44, true);
    const trunk = (d: string) => /H([\d.]+)V/.exec(d)?.[1];
    expect(trunk(at(600))).toBeDefined();
    expect(trunk(at(600))).toBe(trunk(at(20)));
    expect(joint({ x: 0, y: 100, w: 50 }, { x: 94, y: 600, w: 40 }, 1, 44)).toContain("C");
  });
});
describe("folds and the stage", () => {
  it("a bar more over the map is the same stage, a turned tablet is not", () => {
    expect(resized({ w: 1440, h: 760 }, { w: 1440, h: 800 })).toBe(false);
    expect(resized({ w: 1440, h: 800 }, { w: 390, h: 800 })).toBe(true);
  });
});

describe("mind map keys", () => {
  it("right opens, then enters; left goes to the parent and out", () => {
    expect(stepFrom(draw("root"), "a", "right")).toEqual({ open: "a" });
    expect(stepFrom(draw("root", "a"), "a", "right")).toEqual({ to: "a1" });
    expect(stepFrom(draw("root", "a"), "a2", "right")).toBeNull();
    expect(stepFrom(draw("root", "a"), "a2", "left")).toEqual({ to: "a" });
    expect(stepFrom(draw("root"), "root", "left")).toBe("out");
  });
  it("up and down stay in the column, across parents", () => {
    const pic = draw("root", "a", "b");
    expect(stepFrom(pic, "a2", "down")).toEqual({ to: "b1" });
    expect(stepFrom(pic, "b1", "up")).toEqual({ to: "a2" });
    expect(stepFrom(pic, "a1", "up")).toBeNull();
  });
  it("one level more, one level less", () => {
    const one = relevel(root, new Set(["root"]), 1);
    expect(one).toEqual(new Set(["root", "a", "b"]));
    // everywhere stops at the leaves; a leaf itself unfolds its cards
    expect(relevel(root, one, 1)).toEqual(one);
    expect(relevel(leafA, one, 1).has("a1")).toBe(true);
    expect(relevel(leafA, new Set([...one, "a1"]), -1)).toEqual(one);
    expect(relevel(root, one, -1)).toEqual(new Set(["root"]));
    expect(relevel(root, new Set(["root"]), -1)).toEqual(new Set(["root"]));
  });
  it("unfolds everything under a node but not the cards, and folds it again", () => {
    const all = unfoldUnder(root, new Set(["root"]));
    expect(all).toEqual(new Set(["root", "a", "b"]));
    expect(unfoldUnder(root, all)).toEqual(new Set(["root"]));
    expect(unfoldUnder(leafA, new Set()).has("a1")).toBe(true);
  });
});

describe("how a subject opens", () => {
  const wide = (branches: number, leaves: number, seen: (i: number) => number = () => 0) =>
    twig("root", Array.from({ length: branches }, (_, i) => ({ ...twig(`${i}`, Array.from({ length: leaves }, (_, j) => twig(`${i}.${j}`))), cards: 10, seen: seen(i) })), "root");
  const stage = { w: 1440, h: 800 };
  const first = (r: Twig, s = stage) => {
    const width = (t: Twig) => t.title.length * 10;
    const metrics: Metrics = { width, max: widest(r, s, true, width), gutter: 44 };
    const open = firstOpen(r, metrics, true, s);
    return { open, ok: fits(layMind(r, (k) => open.has(k), { ...metrics, rows: rowsIn(r, open, metrics, true, s) }, true), s) };
  };
  it("opens every branch when they all fit the stage", () => {
    const { open, ok } = first(wide(12, 5));
    expect(open.size).toBe(13);
    expect(ok).toBe(true);
  });
  it("otherwise fills the stage, the branches under way first", () => {
    const { open, ok } = first(wide(12, 12, (i) => (i === 3 || i === 9 ? 4 : 0)));
    expect(ok).toBe(true);
    expect(open.has("3") && open.has("9")).toBe(true);
    expect(open.size).toBeLessThan(13);
  });
});
