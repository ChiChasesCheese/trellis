import { describe, expect, it } from "vitest";
import { indexCards } from "./cards";
import type { CardLine, NodeDoc } from "./contract";
import { RESULT_CAP, searchList, splitMatch } from "./results";
import { buildTree } from "./tree";

const node = (id: string, title: string, parent: string | null, cards = 0): NodeDoc => ({ id, title, parent, cards, studied: 0 }) as unknown as NodeDoc;
const card = (id: string, nd: string, label: string): CardLine => ({ schema: "trellis.card/1", id, node: nd, type: "qa", step: null, label, q: "", a: "", tags: [] });

const tree = buildTree([
  node("a", "基础", null),
  node("a.one", "幂等性", "a"),
  node("a.two", "接口幂等", "a"),
  node("b", "幂等", null),
  node("b.x", "别的", "b"),
]);
const cards = indexCards([[card("c1", "b.x", "为什么需要幂等键"), card("c2", "a.one", "无关的卡")]]);

describe("searchList", () => {
  it("counts nodes and cards; nodes come first, exact then prefix then the rest", () => {
    const r = searchList(tree, "幂等", cards);
    expect(r.total).toBe(4);
    expect(r.rows.map((h) => (h.kind === "node" ? h.n.id : h.card.id))).toEqual(["b", "a.one", "a.two", "c1"]);
  });
  it("gives a node its path and a card the path of its leaf", () => {
    const r = searchList(tree, "幂等", cards);
    expect(r.rows[1]).toMatchObject({ kind: "node", path: ["基础"] });
    expect(r.rows[3]).toMatchObject({ kind: "card", path: ["幂等", "别的"] });
  });
  it("is empty for an empty query and for no match; the card level off passes no cards", () => {
    expect(searchList(tree, "  ", cards)).toEqual({ total: 0, rows: [] });
    expect(searchList(tree, "没有", cards).total).toBe(0);
    expect(searchList(tree, "幂等", null).total).toBe(3);
  });
  it("cuts the rows at the cap but still counts everything", () => {
    const many = indexCards([Array.from({ length: RESULT_CAP + 50 }, (_, i) => card(`k${i}`, "b.x", `幂等 ${i}`))]);
    const r = searchList(tree, "幂等", many);
    expect(r.total).toBe(3 + RESULT_CAP + 50);
    expect(r.rows.length).toBe(RESULT_CAP);
  });
});

describe("splitMatch", () => {
  it("marks every occurrence, any case", () => {
    expect(splitMatch("Kafka and kafka", "KAFKA")).toEqual([
      { t: "Kafka", m: true },
      { t: " and ", m: false },
      { t: "kafka", m: true },
    ]);
  });
  it("returns the text whole when nothing matches", () => {
    expect(splitMatch("abc", "z")).toEqual([{ t: "abc", m: false }]);
  });
});
