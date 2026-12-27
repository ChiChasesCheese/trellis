import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import type { CardLine, DomainDoc, IndexDoc } from "../../contract";
import { fixtureCards, fixtureJson, fixtureLoader } from "../../testkit";
import { buildTree } from "../../tree";
import { Commands } from "../kernel/commands";
import { KernelCtx } from "../kernel/hooks";
import { EMPTY_LOG, Journal } from "../kernel/journal";
import type { World } from "../kernel/protocol";
import { trailOf } from "../kernel/trail";
import { Progress } from "./Progress";
import { cardNames, subjectCount } from "./ProgressCount";

const id = fixtureJson<IndexDoc>("index.json").domains.find((d) => d.cards > 2)!.id;
const doc = fixtureJson<DomainDoc>(`d/${id}.json`);
const tree = buildTree(doc.nodes);
const all = fixtureCards(id) as CardLine[];
const names = (n: string) => all.filter((c) => c.node === n);
const world: World = { id, title: doc.title, doc, tree, trail: trailOf(tree), names, cards: names, warm: () => {}, retry: () => {} };
const node = world.trail.find((n) => names(n.id).length >= 2)!;
const cards = names(node.id);
afterEach(cleanup);

describe("how much of the subject", () => {
  const seen = new Set(world.trail.flatMap((n) => [...(n.seenIds ?? [])]));
  const base = subjectCount(world, EMPTY_LOG);
  it("adds what was read here and the export does not know, once", () => {
    expect(base).toEqual({ done: tree.roots.reduce((s, n) => s + (n.studied ?? 0), 0), of: doc.cards });
    const fresh = all.find((c) => !seen.has(c.id) && tree.byId.get(c.node)?.seenIds)!;
    expect(subjectCount(world, { read: { [fresh.id]: 1, elsewhere: 1 }, tries: { [fresh.id]: { g: 3, at: 1 } } }).done).toBe(base.done + 1);
    const old = [...seen][0];
    if (old) expect(subjectCount(world, { read: { [old]: 1 }, tries: {} }).done).toBe(base.done);
  });
  it("says what it knows while the names are still loading", () => {
    expect(subjectCount({ ...world, names: () => null }, { read: { x: 1 }, tries: {} })).toEqual(base);
  });
});

it("tells cards of one name apart by what each is about", () => {
  const card = (kind: string, name = "热点键 (Hot Keys)"): CardLine => ({ ...cards[0]!, label: name, q: `**${name}**｜跨题模式 · ${kind}\n\n问题？` });
  expect(cardNames([card("共性"), card("怎么选"), card("失败", "幂等")])).toEqual(["热点键：共性", "热点键：怎么选", "幂等"]);
});

it("a segment for each card, filled by result, the current one marked, each a way there", () => {
  const journal = new Journal(null);
  journal.grade(cards[0]!.id, 1);
  const went: string[] = [];
  render(
    <KernelCtx.Provider value={{ loader: fixtureLoader(), commands: new Commands(), journal, lang: "zh", toast: () => {} }}>
      <Progress world={world} node={node} cards={cards} current={cards[1]!.id} onGo={(c) => went.push(c)} />
    </KernelCtx.Provider>,
  );
  const links = screen.getAllByRole("link");
  expect(links).toHaveLength(cards.length);
  expect(links[0]!.getAttribute("aria-label")).toContain("没想起来");
  expect(links[0]!.parentElement!.className).toContain("is-1");
  expect(links.map((a) => a.getAttribute("aria-current"))).toEqual(cards.map((_, i) => (i === 1 ? "step" : null)));
  expect(document.querySelector(".progress-at")!.textContent).toBe(`2 / ${cards.length}`);
  fireEvent.click(links[0]!);
  expect(went).toEqual([cards[0]!.id]);
});
