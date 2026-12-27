import { describe, expect, it } from "vitest";
import type { CardLine, DomainDoc, IndexDoc, Site } from "./contract";
import { english, preferred, tongue } from "./english";
import type { Loader } from "./loader";

const card = (id: string, q: string): CardLine => ({ schema: "trellis.card/1", id, node: "n", type: "qa", step: 1, label: q, q, a: "答案", tags: [] });
const base = (translations?: string[]): Loader =>
  ({
    source: { base: "http://x/data/", external: false },
    site: async () => ({ lang: "zh", translations }) as Site,
    index: async () => ({ domains: [{ id: "k", title: "卡夫卡", lang: "zh" }, { id: "z", title: "别的", lang: "zh" }] }) as IndexDoc,
    domain: async (id) => ({ id, title: "卡夫卡", lang: "zh", nodes: [{ id: "n", title: "首领", summary: "写入" }, { id: "m", title: "没翻", summary: "" }] }) as unknown as DomainDoc,
    cards: async () => [card("a", "为什么"), card("b", "怎么")],
    find: async () => [["a", "n", "为什么"], ["b", "n", "怎么"]],
  }) as Partial<Loader> as Loader;
const files: Record<string, string> = {
  "http://x/data/en/index.json": JSON.stringify({ domains: { k: { title: "Kafka", named: true, branches: ["n"] } } }),
  "http://x/data/en/k.json": JSON.stringify({ names: { n: ["Leader", "Writes"] }, labels: { a: "Why" } }),
  "http://x/data/en/k/n.jsonl": JSON.stringify({ id: "a", label: "Why", q: "Why?", a: "Because" }) + "\n",
};
const net = (asked: string[] = [], broken = "") => async (url: string) => (asked.push(url), url in files && !url.endsWith(broken || "?") ? new Response(files[url]) : new Response("", { status: 404 }));

describe("the language to begin with", () => {
  it.each([
    ["zh", ["en-US", "en"], "en"],
    ["zh", ["fr"], "en"],
    ["zh", ["zh-CN"], "zh"],
    ["zh", ["en-US", "zh-TW"], "zh"], // reads both: the original
    ["zh", [], "zh"],
    ["en", ["zh-CN"], "en"],
  ])("site %s, browser %j: %s", (site, asked, want) => expect(preferred(site, asked)).toBe(want));
  it("a text left in Chinese is told from one with a word of it", () => {
    expect(tongue("为什么首领会变", "en")).toBe("zh");
    expect(tongue("The word 首领 means leader here", "en")).toBe("en");
    expect(tongue("anything", "zh")).toBe("zh");
  });
});

describe("english()", () => {
  it("lays translations over the original and leaves the rest as it is", async () => {
    const l = english(base(["en"]), net());
    expect((await l.index()).domains.map((d) => [d.title, d.lang])).toEqual([["Kafka", "en"], ["别的", "zh"]]);
    const doc = await l.domain("k");
    expect([doc.title, doc.lang, ...doc.nodes.map((n) => n.title)]).toEqual(["Kafka", "en", "Leader", "没翻"]);
    expect((await l.cards("k", "n")).map((c) => [c.q, c.a, c.node])).toEqual([["Why?", "Because", "n"], ["怎么", "答案", "n"]]);
    expect(await l.find("d/k/cards/find.json")).toEqual([["a", "n", "Why"], ["b", "n", "怎么"]]);
  });
  it("asks for nothing where the site has no translation", async () => {
    const asked: string[] = [];
    expect((await english(base(), net(asked)).domain("k")).title).toBe("卡夫卡");
    expect(asked).toEqual([]);
  });
  it("shows the original when a translation cannot be read, and tries again the next time", async () => {
    const asked: string[] = [];
    const l = english(base(["en"]), net(asked, "n.jsonl"));
    expect((await l.cards("k", "n"))[0]!.q).toBe("为什么");
    await l.cards("k", "n");
    expect(asked.filter((u) => u.endsWith("n.jsonl"))).toHaveLength(2);
  });
});
