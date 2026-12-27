import { render, screen } from "@testing-library/preact";
import { describe, expect, it } from "vitest";
import { indexCards } from "./cards";
import { Card } from "./components/CardStack";
import { toMapData } from "./components/MindMap";
import { Results } from "./components/Results";
import { searchList } from "./results";
import { getStrings } from "./strings";
import { buildTree, cardSeen } from "./tree";
import { fixtureCards, fixtureJson } from "./testkit";

// ADR 0017: a Snapshot names a node's studied cards; every place a card is listed shows it as one tick
const alpha = buildTree(fixtureJson("d/alpha.json").nodes);
const beta = buildTree(fixtureJson("d/beta.json").nodes); // the Snapshot has no entry for beta
const index = indexCards([fixtureCards("alpha")]);
const t = getStrings("zh");
const card = (id: string) => index.byId.get(id)!;
const text = (n: { content: string; children?: unknown[] }): string => n.content + (n.children ?? []).map((c) => text(c as never)).join("");

describe("a card's studied state", () => {
  it("is read from its node: studied, not yet, or unknown when the Snapshot does not say", () => {
    expect(cardSeen(alpha.byId.get("basics.one"), "alpha-one-1")).toBe(true);
    expect(cardSeen(alpha.byId.get("basics.two"), "alpha-two-1")).toBe(false);
    const b = beta.roots[0]!;
    expect(cardSeen(b, "anything")).toBeNull();
    expect(cardSeen(undefined, "alpha-one-1")).toBeNull();
  });

  it("the ticks of a node and everything under it add up to its studied count", () => {
    const own = (id: string): number => {
      const n = alpha.byId.get(id)!;
      return (n.seenIds?.size ?? 0) + n.kids.reduce((a, k) => a + own(k.id), 0);
    };
    for (const n of alpha.byId.values()) expect(own(n.id)).toBe(n.studied);
  });

  it("leads each card on the map: filled when studied, empty when not", () => {
    const props = { title: "甲", studied: 0, cards: 0, tree: alpha, open: new Set(["basics", "basics.one", "basics.two"]), selected: null, selectedCard: null, cl: { on: true, index, state: () => "ok" as const } };
    const html = text(toMapData(props, t) as never);
    expect(html).toMatch(/data-card="alpha-one-1"[^>]*><span class="strip strip--card"[^>]*title="学过"><i class="on"><\/i><\/span>第一课问题 1/);
    expect(html).toMatch(/data-card="alpha-two-1"[^>]*><span class="strip strip--card"[^>]*title="没学"><i><\/i><\/span>/);
  });

  it("is said in a card's foot, and not at all when unknown", () => {
    const { container, rerender } = render(<Card card={card("alpha-two-1")} external={false} seen={false} />);
    expect(container.querySelector(".ix-seen")!.textContent).toBe("没学");
    expect(container.querySelector(".ix-seen .strip i.on")).toBeNull();
    rerender(<Card card={card("alpha-one-1")} external={false} seen />);
    expect(container.querySelector(".ix-seen--on")!.textContent).toBe("学过");
    rerender(<Card card={card("alpha-one-1")} external={false} seen={null} />);
    expect(container.querySelector(".ix-seen")).toBeNull();
  });

  it("follows a card hit in search results, read aloud after its label", () => {
    const list = searchList(alpha, "第二课问题", index);
    render(<Results domainId="alpha" query="第二课问题" list={list} waiting={false} onNode={() => {}} onCard={() => {}} onClear={() => {}} />);
    expect(screen.getByRole("option", { name: /第二课问题 1，没学/ })).toBeTruthy();
    expect(document.querySelectorAll(".res-row--card .strip--card")).toHaveLength(2);
  });
});
