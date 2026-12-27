import { describe, expect, it } from "vitest";
import { between, fitBox, hold, reveal, toScreen, toSheet, zoomAt, type View } from "./camera";
import { headTop, markHeight, placeLabels } from "./labels";
import { LEAF, nearestStop, nextStop, stopsFor, TITLES, viewSubject } from "./levels";
import { HEAD, layPlate } from "./plate";
import { besides, walk } from "./useNav";
import { setSheet } from "./flow";
import { lineOf } from "./Line";
import { noteOf } from "./lens";
import { buildTree, type TNode } from "../../../tree";
import { fixtureJson } from "../../../testkit";
import type { DomainDoc, IndexDoc } from "../../../contract";

const size = { w: 1400, h: 800 };
const pad = { l: 20, t: 20, r: 20, b: 20 };
const domains = Array.from({ length: 12 }, (_, i) => ({ id: `s${i}`, title: `s${i}`, nodes: 60 + i * 40, leaves: 50 + i * 35 }));
const plate = layPlate(domains, 1.75);

describe("camera", () => {
  it("keeps the point under the pointer while zooming", () => {
    const v: View = { x: 3, y: 4, k: 5 };
    const p = toSheet(v, 300, 200);
    const s = toScreen(zoomAt(v, 17, 300, 200), p.x, p.y);
    expect(s.x).toBeCloseTo(300);
    expect(s.y).toBeCloseTo(200);
  });
  it("flies in one movement: one point of the sheet never moves on the way", () => {
    const a: View = { x: 0, y: 0, k: 4 };
    const b: View = { x: 50, y: 30, k: 24 };
    const f = { x: (b.x * b.k - a.x * a.k) / (b.k - a.k), y: (b.y * b.k - a.y * a.k) / (b.k - a.k) };
    const at = toScreen(a, f.x, f.y);
    for (const t of [0.2, 0.5, 0.9]) {
      const s = toScreen(between(a, b, t), f.x, f.y);
      expect(s.x).toBeCloseTo(at.x);
      expect(s.y).toBeCloseTo(at.y);
    }
    expect(between(a, b, 1)).toEqual(b);
    expect(between(a, { ...a, x: 10 }, 0.5).x).toBeCloseTo(5);
  });
  it("never loses the sheet", () => {
    const sheet = { w: 400, h: 200 };
    const v = hold({ x: 9999, y: -9999, k: 10 }, sheet, size, pad);
    expect(v.x).toBeLessThan(400);
    expect(v.y).toBeGreaterThan(-80);
    const small = hold({ x: 50, y: 50, k: 1 }, sheet, size, pad);
    expect(toScreen(small, 200, 100).x).toBeCloseTo(700);
  });
  it("moves only as far as it must to show a cell", () => {
    const v: View = { x: 0, y: 0, k: 10 };
    expect(reveal(v, { x: 20, y: 20, w: 10, h: 1 }, size, pad)).toBe(v);
    expect(reveal(v, { x: 20, y: 100, w: 10, h: 1 }, size, pad).y).toBeCloseTo(101 - 78);
  });
  it("fits a box and respects the largest scale", () => {
    expect(fitBox({ x: 0, y: 0, w: 10, h: 10 }, size, pad, 12).k).toBe(12);
  });
});

describe("levels", () => {
  const stops = stopsFor(plate, plate.blocks[3]!, size);
  it("widen in order and end at a leaf", () => {
    expect(stops[0]!.level).toBe("all");
    expect(stops.at(-1)).toEqual({ level: "leaf", k: LEAF });
    stops.slice(1).forEach((s, i) => expect(s.k).toBeGreaterThan(stops[i]!.k));
  });
  it("settle at the nearest and step to the next", () => {
    expect(nearestStop(stops, stops[0]!.k * 1.1).level).toBe("all");
    expect(nearestStop(stops, 34).level).toBe("leaf");
    expect(nextStop(stops, stops[0]!.k, 1)).toBe(stops[1]);
    expect(nextStop(stops, stops[0]!.k, -1)).toBeNull();
    expect(nextStop(stops, LEAF, 1)).toBeNull();
  });
});

describe("marks without colour", () => {
  const node = (over: Partial<TNode>): TNode => ({ id: "n", parent: null, title: "n", summary: "", core: false, requires: [], depth: 0, order: 0, cards: 4, studied: 2, reach: null, level: 0, hold: null, flags: [], readings: [], seen: ["b", "d"], seenIds: new Set(["b", "d"]), kids: [], ...over });
  const names = ["a", "b", "c", "d"].map((id) => ({ id }));
  it("fills a phone row where the studied cards are, or counts from the left until their names are in", () => {
    expect(lineOf("studied", node({}), names).marks).toEqual([false, true, false, true]);
    expect(lineOf("studied", node({}), null).marks).toEqual([true, true, false, false]);
    expect(lineOf("repair", node({}), names).marks).toEqual([false, false, false, false]);
  });
  it("says retention and repair in words, and nothing where nothing is known", () => {
    expect(noteOf("hold", node({ hold: 0.724 }), "zh")).toBe("72%");
    expect(noteOf("hold", node({}), "zh")).toBe("");
    expect(noteOf("repair", node({ flags: ["weak"] }), "en")).toBe("forgotten");
    expect(noteOf("studied", node({ flags: ["weak"], hold: 0.5 }), "en")).toBe("");
  });
});

describe("words", () => {
  const index = fixtureJson<IndexDoc>("index.json");
  const p = layPlate(index.domains, 1.75);
  const d = index.domains.reduce((a, b) => (b.nodes > a.nodes ? b : a));
  const sheet = setSheet(d.id, buildTree(fixtureJson<DomainDoc>(`d/${d.id}.json`).nodes), p.byId.get(d.id)!);
  const sheets = new Map([[d.id, sheet]]);
  it("never cover one another, at any scale", () => {
    for (const k of [3, 5, 8, 12, TITLES, 19, 24, LEAF]) {
      const v = { ...viewSubject(p.byId.get(d.id)!, size), k };
      const all = placeLabels(p, sheets, v, { w: 5000, h: 5000 }).filter((l) => l.domain === d.id && l.cell);
      for (const a of all)
        for (const b of all)
          if (a !== b && a.x < b.x + b.w && b.x < a.x + a.w) expect(Math.abs(a.y - b.y), `${a.key} ${b.key} at ${k}`).toBeGreaterThanOrEqual(Math.min(a.h, b.h) - 0.5);
    }
  });
  it("come in by importance: subjects, branches, then leaves", () => {
    const kinds = (k: number) => new Set(placeLabels(p, sheets, { ...viewSubject(p.byId.get(d.id)!, size), k }, { w: 9000, h: 9000 }).map((l) => l.kind));
    expect([...kinds(4)]).toEqual(["subject"]);
    expect(kinds(9).has("leaf")).toBe(false);
    expect(kinds(9).has("top")).toBe(true);
    expect(kinds(TITLES).has("leaf")).toBe(true);
  });
  it("name every top-level branch wherever a subject rests, and say which branch a column goes on with", () => {
    for (const s of [size, { w: 1000, h: 560 }, { w: 1880, h: 960 }]) {
      const v = viewSubject(p.byId.get(d.id)!, s);
      const said = placeLabels(p, sheets, { ...v, x: v.x }, { w: 9000, h: 9000 }).filter((l) => l.domain === d.id);
      const tops = sheet.cells.filter((c) => c.n.level === 0);
      expect(said.filter((l) => l.kind === "top").map((l) => l.key)).toEqual(tops.map((c) => c.n.id));
      const heads = tops.filter((c) => c.y === p.byId.get(d.id)!.y + HEAD).reduce((n, c) => n + c.span, 0);
      const columns = new Set(sheet.cells.map((c) => c.x));
      // every column stands under exactly one heading, however many columns that spans
      expect(heads + sheet.goesOn.reduce((n, g) => n + g.cols, 0)).toBe(columns.size);
    }
  });
  it("print a name once per run, however many nested branches repeat it", () => {
    const base = fixtureJson<DomainDoc>(`d/${d.id}.json`).nodes[0]!;
    const n = (id: string, parent: string | null, title: string, cards: number, leaf = false) => ({ ...base, id, parent, title, cards, leaf, seen: null });
    const tree = buildTree([
      n("a", null, "支付", 6), n("b", "a", "账务", 3), n("c", "b", "账务（Ledger）", 3), n("c1", "c", "摘要", 3, true),
      n("d", "a", "案例", 3), n("e", "d", "案例：总览", 3), n("e1", "e", "摘要", 3, true),
    ]);
    const block = { id: "s", x: 0, y: 0, cols: 2, rows: 30, used: 30 };
    const own = setSheet("s", tree, block);
    const one = { ...p, blocks: [block], byId: new Map([["s", block]]) };
    const said = placeLabels(one, new Map([["s", own]]), { x: 0, y: 0, k: 9 }, { w: 9000, h: 9000 }).filter((l) => l.cell).map((l) => l.text);
    expect(said).toEqual(["支付", "账务", "案例", "总览"]);
    expect(own.byId.has("c")).toBe(true);
  });
  it("leaves room for the title above the entries", () => {
    const b = p.byId.get(d.id)!;
    expect(headTop(b, viewSubject(b, size))).toBeLessThan(size.h / 3);
    let last = Infinity;
    for (const k of [9, 11, 13, TITLES]) {
      const h = markHeight(k, { head: 0, h: 1 });
      expect(h).toBeLessThanOrEqual(last + 0.01);
      last = h;
    }
  });
  it("walks the tree with the arrows and the sheet with the arrows", () => {
    const first = sheet.cells[0]!;
    expect(walk(sheet, null, "down", false)).toEqual({ node: first.n.id });
    const branch = sheet.cells.find((c) => c.n.kids.length)!;
    expect(walk(sheet, branch.n.id, "right", false)).toEqual({ node: branch.n.kids[0]!.id });
    const leaf = sheet.cells.find((c) => c.n.parent && !c.n.kids.length)!;
    expect(walk(sheet, leaf.n.id, "right", false)).toEqual({ open: leaf.n.id });
    expect(walk(sheet, leaf.n.id, "right", true)).toEqual({ enter: true });
    expect(walk(sheet, leaf.n.id, "left", true)).toEqual({ close: true });
    expect(walk(sheet, leaf.n.id, "left", false)).toEqual({ node: leaf.n.parent });
    expect(besides(plate, null, "right")?.id).toBe("s0");
    const right = besides(plate, "s0", "right");
    if (right) expect(right.x).toBeGreaterThan(plate.blocks[0]!.x);
  });
});
