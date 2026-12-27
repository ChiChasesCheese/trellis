import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { DomainDoc, IndexDoc, NodeDoc } from "../../../contract";
import { createLoader } from "../../../loader";
import { BASE, fakeFetch, fixtureJson } from "../../../testkit";
import { buildTree } from "../../../tree";
import { Commands } from "../../kernel/commands";
import { KernelCtx } from "../../kernel/hooks";
import { EMPTY_LOG, Journal, type Log } from "../../kernel/journal";
import { hrefOf, step, type Move } from "../../kernel/place";
import type { Atlas } from "../../kernel/protocol";
import { trailOf } from "../../kernel/trail";
import { endOf, weakestOf } from "./ends";
import Desk from "./index";
import { openedBy } from "./opens";
import { reason, short } from "./words";

const node = (id: string, x: Partial<NodeDoc> = {}): NodeDoc => ({ id, parent: null, title: id.toUpperCase(), summary: "", core: false, requires: [], depth: 0, order: 0, leaf: true, cards: 3, studied: 0, reach: 0, level: 0, hold: null, flags: [], readings: [], ready: false, ...x });
const doc = (nodes: NodeDoc[]): DomainDoc => ({ schema: "trellis.domain/1", id: "k", title: "k", lang: "zh", cards: 10, snapshot_date: null, nodes });
const stop = (n: string) => ({ domain: "k", node: n, title: n.toUpperCase(), lang: "zh" });
const log = (x: Partial<Log>): Log => ({ ...EMPTY_LOG, ...x });

describe("the end of a route", () => {
  it("counts the last word on each card since the route began, whether it was tried or explained", () => {
    const l = log({
      tries: { a1: { g: 1, at: 20 }, a2: { g: 3, at: 5 }, a3: { g: 2, at: 30 } },
      talks: [{ node: "a", domain: "k", at: 25, ms: 1, asked: ["a1", "a2"], missed: ["a2"] }],
    });
    // a1 missed at 20, explained at 25; a2's own mark is older than the route, the talk missed it; a3 partly
    expect(endOf(stop("a"), 10, l, ["a1", "a2", "a3"], 3)).toMatchObject({ marks: [3, 1, 2], had: 1, partly: 1, missed: 1, untried: 0, first: "a2" });
    expect(endOf(stop("b"), 10, l, null, 4)).toMatchObject({ marks: [null, null, null, null], untried: 4, first: null });
  });
  it("repairs the stop with the most missed, and nothing when all came back", () => {
    const l = log({ tries: { a1: { g: 2, at: 20 }, b1: { g: 1, at: 20 }, c1: { g: 3, at: 20 } } });
    const ends = ["a", "b", "c"].map((n) => endOf(stop(n), 10, l, [`${n}1`], 1));
    expect(weakestOf(ends)!.stop.node).toBe("b");
    expect(weakestOf([ends[2]!])).toBeNull();
  });
  it("names the topics that can be read now because of the route, and not those still waiting for something else", () => {
    const d = doc([node("a", { required_by: ["x", "y", "z", "b"] }), node("b", { requires: ["a"] }), node("x", { requires: ["a", "old"] }), node("y", { requires: ["a", "other"] }), node("z", { requires: ["a"], studied: 2 }), node("old", { hold: 0.8, studied: 3 }), node("other")]);
    const through = new Set(["a", "b"]);
    expect(openedBy(buildTree(d.nodes), "a", through).map((n) => n.id)).toEqual(["x"]);
  });
});

describe("words", () => {
  const l = (zh: string) => zh;
  it("a reason names one topic it opens", () => {
    const leg = { why: { k: "ready", core: false, bearing: 5, opens: "主备切换" } } as never;
    expect(reason(l, leg)).toBe("可以开始了，学会它能打开「主备切换」等 5 个主题。");
    expect(reason(l, { why: { k: "ready", core: false, bearing: 1, opens: "主备切换" } } as never)).toBe("可以开始了，学会它能打开「主备切换」。");
  });
  it("a short name loses its gloss, never half of it", () => {
    expect(short("工具里的数据结构与算法（under the hood）")).toBe("工具里的数据结构与算法");
    expect(short("日志（journal）与回放 (replay)")).toBe("日志与回放");
    expect(short("（无题）")).toBe("（无题）");
    expect(short("f(x) 的极限")).toBe("f(x) 的极限");
  });
});

const index = fixtureJson<IndexDoc>("index.json");
const id = index.domains.find((d) => d.cards > 2)!.id;
const trail = trailOf(buildTree(fixtureJson<DomainDoc>(`d/${id}.json`).nodes));

function open(journal: Journal) {
  const loader = createLoader({ base: BASE, external: false }, { fetchImpl: fakeFetch(), delayMs: 1 });
  const commands = new Commands();
  const moves: Move[] = [];
  const atlas: Atlas = { site: fixtureJson("site.json"), index, daily: fixtureJson("daily.json"), external: false, lang: "zh", skin: "", dark: false, still: true, wide: true };
  render(
    <KernelCtx.Provider value={{ loader, commands, journal, lang: "zh", toast: () => {} }}>
      <Desk atlas={atlas} go={(m) => void moves.push(m)} href={(m) => hrefOf(step({ at: "home" }, m))} />
    </KernelCtx.Provider>,
  );
  return { loader, moves };
}
beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("home at the end of a route", () => {
  const walked = (n: number) => {
    const j = new Journal(null);
    const stops = trail.slice(0, 2).map((t) => ({ domain: id, node: t.id, title: t.title, lang: "zh" }));
    j.set(() => ({ route: { at: Date.now() - 1000, stops } }));
    for (const s of stops.slice(0, n)) j.visit(s.domain, s.node, s.title);
    return j;
  };
  it("leads with the closing, not with the leaf just finished", async () => {
    open(walked(2));
    expect((await screen.findByRole("heading", { level: 1 })).textContent).toContain("2 组");
    expect(screen.queryByRole("button", { name: /^接着读/ })).toBeNull();
    expect(document.querySelectorAll(".desk-ends > li")).toHaveLength(2);
    expect(document.querySelectorAll(".desk-main")).toHaveLength(1);
  });
  it("is not there before every stop was opened", async () => {
    open(walked(1));
    expect(await screen.findByRole("button", { name: /^接着走/ })).toBeTruthy();
    expect(document.querySelector(".desk-ends")).toBeNull();
  });
  it("sends the reader to the first card missed", async () => {
    const j = walked(2);
    const { loader, moves } = open(j);
    const mine = (await loader.cards(id)).filter((c) => c.node === trail[1]!.id);
    j.grade(mine[0]!.id, 1);
    fireEvent.click(await screen.findByRole("button", { name: /^去补/ }));
    expect(moves.at(-1)).toEqual({ do: "read", domain: id, node: trail[1]!.id, card: mine[0]!.id });
  });
  it("puts the route away and leads with the next one", async () => {
    const j = walked(2);
    open(j);
    fireEvent.click(await screen.findByRole("button", { name: /^收起来/ }));
    expect(j.get().route).toBeNull();
    await waitFor(() => expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("下一条路线"));
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
    expect(await screen.findByRole("button", { name: /^开始/ })).toBeTruthy();
  });
});
