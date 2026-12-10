import { describe, expect, it } from "vitest";
import { branchOf, cardLabel, indexCards, LABEL_MAX, mergeCards, ownCards } from "./cards";
import { buildTree } from "./tree";
import { fixtureCards, fixtureJson } from "./testkit";

const q = (s: string) => ({ id: "c1", q: s });

describe("cardLabel", () => {
  it("uses the bold title at the start of the question", () => {
    expect(cardLabel(q("**两阶段提交** 怎么保证原子性？\n\n细节"))).toBe("两阶段提交");
    expect(cardLabel(q("<b>幂等键</b>：何时生成"))).toBe("幂等键");
  });
  it("else the first line of plain text", () => {
    expect(cardLabel(q("\n\n## 先写 `WAL` 再写页\n第二行"))).toBe("先写 WAL 再写页");
    expect(cardLabel(q("{{c1::Raft}} 用任期号防止脑裂"))).toBe("Raft 用任期号防止脑裂");
  });
  it("cuts at 36 characters and counts CJK characters, not bytes", () => {
    const long = "一二三四五六七八九十".repeat(5);
    const out = cardLabel(q(long));
    expect(Array.from(out).length).toBe(LABEL_MAX);
    expect(out.endsWith("…")).toBe(true);
    expect(cardLabel(q("a".repeat(36)))).toBe("a".repeat(36));
  });
  it("falls back to the id when there is no text", () => {
    expect(cardLabel({ id: "card-9", q: "  " })).toBe("card-9");
  });
});

describe("cards and the tree", () => {
  const tree = buildTree(fixtureJson("d/alpha.json").nodes);
  it("own cards: a leaf has all of its count, a branch only what is not in its kids", () => {
    expect(ownCards(tree.byId.get("basics.one")!)).toBe(4);
    expect(ownCards(tree.byId.get("basics")!)).toBe(0);
    expect(ownCards(tree.byId.get("gap.empty")!)).toBe(0);
  });
  it("finds the top-level branch", () => {
    expect(branchOf(tree, "basics.two")).toBe("basics");
    expect(branchOf(tree, "basics")).toBe("basics");
  });
  it("indexes by node and id, ordered by step, without duplicates", () => {
    const cards = fixtureCards("alpha");
    const idx = indexCards([cards, cards.slice(0, 3)]);
    expect(idx.byId.size).toBe(cards.length);
    expect(idx.byNode.get("basics.one")!.map((c) => c.id)).toEqual(["alpha-one-1", "alpha-one-2", "alpha-one-3", "alpha-one-4"]);
    const stepped = indexCards([[{ ...cards[2]!, id: "x2", step: 2 }, { ...cards[3]!, id: "x1", step: 1 }].map((c) => ({ ...c, node: "n" }))]);
    expect(stepped.byNode.get("n")!.map((c) => c.id)).toEqual(["x1", "x2"]);
  });
});

describe("mergeCards", () => {
  const find: [string, string, string][] = [["a", "n", "A"], ["b", "n", "B"], ["c", "m", "C"]];
  const body = { schema: "trellis.card/1", id: "b", node: "n", type: "qa" as const, step: null, label: "B", q: "body q", a: "body a", tags: [] };
  it("gives a stub for every list entry and no text", () => {
    const m = mergeCards(find, indexCards([]));
    expect(m.byNode.get("n")!.map((c) => c.id)).toEqual(["a", "b"]);
    expect(m.byId.get("a")!.q).toBe("");
    expect(m.byId.get("c")!.label).toBe("C");
  });
  it("a body replaces its stub in place", () => {
    const m = mergeCards(find, indexCards([[body]]));
    expect(m.byNode.get("n")!.map((c) => c.q)).toEqual(["", "body q"]);
  });
  it("without a list the bodies are the rows", () => {
    const b = indexCards([[body]]);
    expect(mergeCards(null, b)).toBe(b);
  });
});

describe("mergeCards keeps the list's order", () => {
  it("a row does not move when its text (with a step) arrives", async () => {
    const { mergeCards, indexCards } = await import("./cards");
    const find: [string, string, string][] = [["a", "n", "甲"], ["b", "n", "乙"], ["c", "n", "丙"]];
    const body = { schema: "trellis.card/1", id: "c", node: "n", type: "qa" as const, step: 1, label: "丙", q: "Q", a: "A", tags: [] }; // sorting by step would lift it first
    const before = mergeCards(find, indexCards([])).byNode.get("n")!.map((c) => c.id);
    const after = mergeCards(find, indexCards([[body]])).byNode.get("n")!.map((c) => c.id);
    expect(before).toEqual(["a", "b", "c"]);
    expect(after).toEqual(["a", "b", "c"]);
  });
});

describe("sharedLead", () => {
  it("drops a lead every sibling repeats, and only then", async () => {
    const { sharedLead, rowLabel } = await import("./cards");
    const labels = ["必知数字 · 现代硬件的上限", "必知数字 · 缓存的数字", "必知数字 · 速查表"];
    expect(sharedLead(labels)).toBe("必知数字 · ");
    expect(rowLabel(labels[1]!, "必知数字 · ")).toBe("缓存的数字");
    expect(sharedLead(["必知数字 · 甲", "别的 · 乙"])).toBe("");
    expect(sharedLead(["单独一张 · 卡"])).toBe("");
    expect(sharedLead(["Kafka：分区", "Kafka：副本"])).toBe("Kafka：");
    expect(sharedLead(["没有分隔符的标题", "没有分隔符的标题二"])).toBe("");
  });
});
