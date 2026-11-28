import { describe, expect, it } from "vitest";
import type { IndexDomain, NodeDoc } from "./contract";
import { buildTree, ancestors, openByDepth, openSet, search, visibleRows as rowsOf, type Row } from "./tree";
import { sortDomains } from "./catalogue";
import { fixtureJson } from "./testkit";

const node = (id: string, parent: string | null, title = id): NodeDoc => ({
  id, parent, title, summary: "", core: false, requires: [], depth: 0, order: 0, cards: 1, studied: 0, reach: 0, level: 0, hold: null, flags: [], readings: [],
});

// ids deliberately share no prefix with their parents
const visibleRows = (...a: Parameters<typeof rowsOf>) => rowsOf(...a).map((r: Row) => (r.kind === "node" ? { id: r.n.id } : { id: r.kind }));
const nodes = [node("A", null, "网络"), node("q9", "A", "传输层"), node("zz", "q9", "TCP 拥塞控制"), node("B", null, "存储"), node("k1", "B", "索引")];

describe("tree", () => {
  const t = buildTree(nodes);
  it("builds levels and kids from parent links", () => {
    expect(t.roots.map((r) => r.id)).toEqual(["A", "B"]);
    expect(t.byId.get("zz")!.level).toBe(2);
    expect(t.byId.get("A")!.kids.map((k) => k.id)).toEqual(["q9"]);
  });
  it("finds ancestors by parent path, not id prefix", () => {
    expect(ancestors(t, "zz").map((a) => a.id)).toEqual(["q9", "A"]);
  });
  it("folds to depth: 2 shows branches, 3 their children, many everything", () => {
    expect(openByDepth(0, 2)).toBe(false);
    expect(openByDepth(0, 3)).toBe(true);
    expect(openByDepth(1, 3)).toBe(false);
    expect(visibleRows(t, openSet(t, 2, null, null)).map((r) => r.id)).toEqual(["A", "B"]);
    expect(visibleRows(t, openSet(t, 3, null, null)).map((r) => r.id)).toEqual(["A", "q9", "B", "k1"]);
    expect(visibleRows(t, openSet(t, 99, null, null)).length).toBe(5);
  });
  it("a search hit unfolds every ancestor", () => {
    const f = search(t, "拥塞");
    expect([...f.hits]).toEqual(["zz"]);
    expect([...f.open].sort()).toEqual(["A", "q9"]);
    const rows = visibleRows(t, openSet(t, 2, null, f)).map((r) => r.id);
    expect(rows).toEqual(["A", "q9", "zz", "B"]);
  });
  it("search finds a card by its label in the find index, before any card file is read, and opens its path", () => {
    const f = search(t, "滑动窗口", null, [["c-1", "zz", "滑动窗口为什么会收缩"], ["c-2", "k1", "别的"]]);
    expect([...f.hits]).toEqual(["c-1"]);
    expect([...f.open].sort()).toEqual(["A", "q9", "zz"]);
  });
  it("search is case-insensitive and an empty query finds nothing", () => {
    expect(search(t, "tcp").hits.has("zz")).toBe(true);
    expect(search(t, "  ").hits.size).toBe(0);
  });
  it("a selected node opens its path", () => {
    expect(openSet(t, 2, "zz", null).has("q9")).toBe(true);
  });
});

describe("sorting", () => {
  const idx = fixtureJson("index.json").domains as IndexDomain[];
  const ids = (k: Parameters<typeof sortDomains>[1]) => sortDomains(idx, k).map((d) => d.id);
  it("by studied, descending", () => expect(ids("studied")[0]).toBe([...idx].sort((a, b) => (b.studied ?? 0) - (a.studied ?? 0))[0]!.id));
  it("by cards and by leaves", () => {
    expect(ids("cards")).toEqual([...idx].sort((a, b) => b.cards - a.cards).map((d) => d.id));
    expect(ids("leaves")[0]).toBe("gamma");
  });
  it("keeps export order for `order`, and is stable on ties", () => {
    expect(ids("order")).toEqual(idx.map((d) => d.id));
    expect(sortDomains(idx, "weak")[0]!.id).toBe("gamma");
  });
  it("puts a domain with no snapshot last by studied", () => {
    expect(ids("studied").at(-1)).toBe("beta");
  });
});

describe("summaryOf", () => {
  it("drops a summary that only repeats the title, keeps one that adds something", async () => {
    const { summaryOf } = await import("./tree");
    expect(summaryOf({ title: "重点补强（Weak Spots）", summary: "重点补强（Weak Spots）" })).toBeNull();
    expect(summaryOf({ title: "Kafka 存储", summary: "kafka存储" })).toBeNull();
    expect(summaryOf({ title: "Kafka 存储", summary: "日志段、索引与保留" })).toBe("日志段、索引与保留");
    expect(summaryOf({ title: "x", summary: "" })).toBeNull();
  });
});
