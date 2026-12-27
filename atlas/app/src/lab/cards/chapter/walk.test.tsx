// Next and previous inside the chapter: its title is a step before the first card. The shell asks `walk` first and moves on when it
// answers false.
import { act, cleanup, render } from "@testing-library/preact";
import { useState } from "preact/hooks";
import { afterEach, expect, it, vi } from "vitest";
import { fixtureCards, fixtureJson } from "../../../testkit";
import type { CardLine, DomainDoc, IndexDoc } from "../../../contract";
import { buildTree } from "../../../tree";
import { Commands } from "../../kernel/commands";
import { KernelCtx, type Kernel } from "../../kernel/hooks";
import { Journal } from "../../kernel/journal";
import type { Atlas, CardHandle, World } from "../../kernel/protocol";
import { trailOf } from "../../kernel/trail";
import Chapter from "./index";

const index = fixtureJson<IndexDoc>("index.json");
const pick = index.domains.flatMap(({ id }) => {
  const doc = fixtureJson<DomainDoc>(`d/${id}.json`);
  const tree = buildTree(doc.nodes);
  const all = fixtureCards(id) as CardLine[];
  return trailOf(tree).map((node) => ({ doc, tree, node, cards: all.filter((c) => c.node === node.id) }));
}).find((x) => x.cards.length >= 2)!;

afterEach(cleanup);
it("the title comes before the first card", () => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  const { doc, tree, node, cards } = pick;
  const world: World = { id: doc.id, title: doc.title, doc, tree, trail: trailOf(tree), names: () => cards, cards: () => cards, warm: () => {}, retry: () => {} };
  const atlas: Atlas = { site: fixtureJson("site.json"), index, daily: fixtureJson("daily.json"), external: false, lang: "zh", skin: "", dark: false, still: true, wide: true };
  // the journal and the commands are all a card stage asks of the kernel
  const kernel: Pick<Kernel, "commands" | "journal" | "lang" | "toast"> = { commands: new Commands(), journal: new Journal(null), lang: "zh", toast: () => {} };
  let handle: CardHandle | null = null;
  let go: (id: string) => void = () => {};
  const Page = () => {
    const [current, set] = useState(cards[0]!.id);
    go = set;
    return <Chapter atlas={atlas} world={world} node={node} cards={cards} current={current} active onCurrent={set} onLeaf={() => {}} prev={null} next={null} onMap={() => {}} expose={(h) => void (handle = h)} />;
  };
  render(<KernelCtx.Provider value={kernel as Kernel}><Page /></KernelCtx.Provider>);
  const walk = (d: 1 | -1) => handle!.walk!(d);
  expect(walk(-1)).toBe(false); // the title is the top: the shell goes to the leaf before
  expect(walk(1)).toBe(true);
  expect(walk(1)).toBe(false); // on the first card: the shell goes to the second
  act(() => go(cards[1]!.id));
  expect(walk(1)).toBe(false);
  expect(walk(-1)).toBe(false);
  act(() => go(cards[0]!.id));
  document.documentElement.scrollTop = 300;
  expect(walk(-1)).toBe(true);
  expect(document.documentElement.scrollTop).toBe(0);
  expect(walk(-1)).toBe(false);
});
