import { describe, expect, it } from "vitest";
import { toMapData } from "./components/MindMap";
import { indexCards } from "./cards";
import { getStrings } from "./strings";
import { buildTree } from "./tree";
import { fixtureCards, fixtureJson } from "./testkit";

const doc = fixtureJson("d/alpha.json");
const tree = buildTree(doc.nodes);
const index = indexCards([fixtureCards("alpha")]);
const props = {
  title: "甲 Alpha",
  studied: 0,
  cards: 0,
  tree,
  open: new Set(["basics", "basics.one"]),
  selected: null,
  selectedCard: null,
  cl: { on: true, index, state: () => "ok" as const },
};
const t = getStrings("zh");
const text = (n: { content: string; children?: unknown[] }): string => n.content + (n.children ?? []).map((c) => text(c as never)).join("");

describe("map labels and a translation proxy", () => {
  it("collects every label the map shows (domain, nodes, cards), for the mirror the proxy translates", () => {
    const seen = new Set<string>();
    toMapData(props, t, { seen });
    expect(seen.has("甲 Alpha")).toBe(true);
    expect(seen.has("基础")).toBe(true);
    expect(seen.has("第一课问题 1")).toBe(true);
  });

  it("draws the translations it is given and leaves the rest as they are", () => {
    const tr = new Map([["基础", "Basics"], ["第一课问题 1", "Lesson one, question 1"]]);
    const html = text(toMapData(props, t, { tr: (s) => tr.get(s) ?? s }) as never);
    expect(html).toContain(">Basics<");
    expect(html).toContain("Lesson one, question 1");
    expect(html).toContain("难点"); // no translation yet: the source stays
    expect(html).not.toContain(">基础<");
  });
});

describe("map labels from data nobody vouches for", () => {
  const bad = '<img src=x onerror=alert(1)>';

  it("writes no contract value into the label HTML as markup", () => {
    const nodes = doc.nodes.map((n: object, i: number) => (i ? n : { ...n, id: bad, title: bad, studied: bad, cards: bad }));
    const html = text(toMapData({ ...props, title: bad, tree: buildTree(nodes as never) }, t) as never);
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img");
  });
});
