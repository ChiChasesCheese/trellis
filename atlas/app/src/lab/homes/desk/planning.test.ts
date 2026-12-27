import { describe, expect, it } from "vitest";
import type { DomainDoc, IndexDomain, NodeDoc } from "../../../contract";
import { EMPTY_LOG, type Log } from "../../kernel/journal";
import { firstSentence, isNew, planFrom, sampleLeaf, shelve } from "./choose";
import { lastCard } from "./Resume";
import { choicesFrom, propose, swap, total, type Budget } from "./planning";
import { doneSince, legsOf, readBudget, routeOf, upNext } from "./sitting";
import { ago } from "./words";

const node = (id: string, x: Partial<NodeDoc> = {}): NodeDoc => ({ id, parent: null, title: id.toUpperCase(), summary: "", core: false, requires: [], depth: 0, order: 0, leaf: true, cards: 5, studied: 0, reach: 0, level: 0, hold: null, flags: [], readings: [], ready: false, ...x });
const doc = (id: string, nodes: NodeDoc[], x: Partial<DomainDoc> = {}): DomainDoc => ({ schema: "trellis.domain/1", id, title: id, lang: "zh", cards: 10, snapshot_date: null, nodes, ...x });
const log = (x: Partial<Log>): Log => ({ ...EMPTY_LOG, ...x });
const visit = (n: string, at = 1, domain = "k") => ({ domain, node: n, title: n.toUpperCase(), at });
const names = (legs: { node: string }[]) => legs.map((l) => l.node);
const plan = (d: DomainDoc[], l: Log, b: Budget) => propose(choicesFrom(d, l), b);

describe("route", () => {
  const ten = { cards: 10 };
  const k = doc("k", [node("a", { ...ten, studied: 5, hold: 0.7 }), node("b", ten), node("c", ten), node("d", { ...ten, ready: true, core: true, bearing: 3 })]);

  it("repairs what the reader stumbled on, then goes on from the last leaf read", () => {
    const l = log({ recent: [visit("a")], talks: [{ node: "a", domain: "k", at: 5, ms: 1, asked: [], missed: ["x", "y"] }] });
    const legs = plan([k], l, 60);
    expect(names(legs)).toEqual(["a", "b", "c"]);
    expect(legs[0]).toMatchObject({ kind: "repair", why: { k: "stumbled", n: 2 } });
    expect(legs[1]).toMatchObject({ kind: "forward", why: { k: "after", title: "A" } });
    expect(legs[2]!.why).toEqual({ k: "after", title: "B" });
  });
  it("stays inside the time, and is never empty when there is something to read", () => {
    for (const b of [20, 40, 60] as const) {
      const legs = plan([k], log({ recent: [visit("a")] }), b);
      expect(legs.length).toBeGreaterThan(0);
      expect(total(legs)).toBeLessThanOrEqual(b * 1.1);
    }
    expect(plan([doc("k", [node("long", { cards: 17, ready: true })])], EMPTY_LOG, 20)).toHaveLength(1);
    expect(plan([doc("k", [])], EMPTY_LOG, 20)).toEqual([]);
  });
  it("leaves a thinly kept leaf alone in a short sitting", () => {
    const l = log({ recent: [visit("b")] });
    expect(plan([k], l, 20)[0]!.kind).toBe("forward");
    expect(plan([k], l, 40)[0]!.why).toEqual({ k: "thin", hold: 0.7 });
  });
  it("an explanation without a slip clears the earlier misses", () => {
    const d = doc("k", [node("a", { studied: 5, hold: 1, seen: ["a1"] }), node("b")]);
    const tries = { a1: { g: 1 as const, at: 3 } };
    expect(choicesFrom([d], log({ tries })).repair).toHaveLength(1);
    expect(choicesFrom([d], log({ tries, talks: [{ node: "a", domain: "k", at: 9, ms: 1, asked: [], missed: [] }] })).repair).toHaveLength(0);
  });
  it("takes the snapshot's weak leaf before a thin one, skips sealed and finished leaves", () => {
    const d = doc("k", [node("a", { studied: 5, hold: 0.8 }), node("w", { studied: 5, hold: 0.4 }), node("s", { flags: ["sealed"] }), node("done", { studied: 5 }), node("n")], { next: { weak: [{ id: "w", hold: 0.4, judged: 3, bearing: 2, urgency: 1 }], ready: [], sealed: 1, uncovered: 0 } });
    const c = choicesFrom([d], log({ recent: [visit("a")] }));
    expect(names(c.repair)).toEqual(["w", "a"]);
    expect(names(c.forward)).toEqual(["n"]);
  });
  it("swaps one leaf, keeps the others, and says when there is nothing left", () => {
    const c = choicesFrom([k], log({ recent: [visit("a")] }));
    const legs = propose(c, 40);
    expect(names(legs)).toEqual(["a", "b"]);
    const other = swap(c, legs, 1, 40, new Set(["k/b"]))!;
    expect(names(other)).toEqual(["a", "c"]);
    expect(swap(c, other, 1, 40, new Set(["k/b", "k/c", "k/d"]))).toBeNull();
    expect(swap(c, legs, 9, 40, new Set())).toBeNull();
  });
});

describe("sitting", () => {
  it("knows which leaves were opened or explained since it began", () => {
    const l = log({ recent: [visit("a", 50), visit("b", 5)], talks: [{ node: "a", domain: "k", at: 60, ms: 1, asked: [], missed: [] }] });
    const legs = ["a", "b"].map((n) => ({ domain: "k", node: n }));
    expect(legs.map((x) => doneSince(l, 10, x))).toEqual(["explained", null]);
    expect(upNext([{} as never, {} as never], ["explained", null])).toBe(1);
  });
  it("is forgotten after half a day", () => {
    const l = log({ route: { at: 0, stops: [{ domain: "k", node: "a", title: "A", lang: "zh" }] } });
    expect(routeOf(l, 3600_000)?.stops).toHaveLength(1);
    expect(routeOf(l, 13 * 3600_000)).toBeNull();
    expect(routeOf(log({ route: { at: 0, stops: [{} as never] } }), 1)).toBeNull();
  });
  it("shows the route as it was planned, whatever has been read since, and a lost stop by its title", () => {
    const k = doc("k", [node("a", { studied: 5, hold: 0.7 }), node("b"), node("c")]);
    const before = log({ recent: [visit("a", 5)] });
    const legs = plan([k], before, 40);
    const stops = [...legs.map(({ domain, node: n, title, lang }) => ({ domain, node: n, title, lang })), { domain: "gone", node: "x", title: "X", lang: "zh" }];
    const after = log({ recent: [visit("b", 20), visit("a", 5)] });
    const shown = legsOf({ at: 10, stops }, [k], after);
    expect(shown.slice(0, -1)).toEqual(legs);
    expect(shown.at(-1)).toMatchObject({ title: "X", why: null, cards: 0 });
  });
  it("keeps the chosen time, and survives a broken store", () => {
    expect(readBudget('{"budget":60}')).toBe(60);
    for (const raw of [null, "{", "null", "7", '{"budget":7}', '"x"', "[null]"]) expect(readBudget(raw)).toBe(40);
  });
});

describe("what the page speaks about", () => {
  const dom = (id: string, x: Partial<IndexDomain> = {}): IndexDomain => ({ id, title: id, lang: "zh", nodes: 1, leaves: 1, cards: 200, studied: 0, reach: 0, level: 0, hold: null, weak: [], uncovered: [], ...x });
  const all = [dom("big", { cards: 4000, reach: 0.1, studied: 400 }), dom("far", { reach: 0.4, studied: 80 }), dom("en", { lang: "en", reach: 0.3, studied: 60 }), dom("tiny", { cards: 5, reach: 1, studied: 5 }), dom("weak", { weak_count: 3 })];
  it("asks for one subject on a first visit, in the visitor's language, and at most two later", () => {
    expect(planFrom(all, EMPTY_LOG, "zh")).toEqual(["far"]);
    expect(planFrom(all, EMPTY_LOG, "en")).toEqual(["en"]);
    expect(planFrom(all, log({ recent: [visit("a", 3, "big"), visit("b", 2, "gone")] }), "zh")).toEqual(["big", "weak"]);
    expect(planFrom([], EMPTY_LOG, "zh")).toEqual([]);
  });
  it("shows a newcomer a leaf that is studied through and short", () => {
    expect(sampleLeaf(doc("k", [node("long", { cards: 17, studied: 17 }), node("good", { studied: 5 }), node("new")]))!.id).toBe("good");
    expect(sampleLeaf(doc("k", []))).toBeNull();
  });
  it("separates started subjects from waiting ones", () => {
    const s = shelve(all);
    expect(s.going.map((d) => d.id)).toEqual(["big", "far", "en", "tiny"]);
    expect(s.waiting.map((d) => d.id)).toEqual(["weak"]);
  });
  it("splits the first sentence in both languages, not at a file name", () => {
    expect(firstSentence("我的地图：四次。页面是静态的。")).toEqual(["我的地图：四次。", "页面是静态的。"]);
    expect(firstSentence("Built from site.json daily. Then more.")).toEqual(["Built from site.json daily.", "Then more."]);
    expect(firstSentence("no stop")).toEqual(["no stop", ""]);
  });
  it("knows a first visit, the last card read, and a day from an hour", () => {
    expect(isNew(EMPTY_LOG)).toBe(true);
    expect(isNew(log({ recent: [visit("a")] }))).toBe(false);
    expect(lastCard(log({ recent: [visit("a", 10)], read: { old: 5, one: 11, two: 12 } }))).toBe("two");
    expect(lastCard(log({ recent: [visit("a", 10)], read: { old: 5 } }))).toBeNull();
    const at = (d: number, h: number) => new Date(2026, 11, d, h).getTime();
    expect(ago((zh) => zh, at(25, 23), at(26, 1))).toBe("昨天");
    expect(ago((zh) => zh, at(26, 1), at(26, 9))).toBe("今天");
  });
});

describe("measured minutes", () => {
  it("are the chapter's, for a repair too, and fill the time there is", () => {
    const d = doc("k", ["a", "b", "c", "d", "e"].map((n) => node(n, n === "a" ? { studied: 5, hold: 0.5 } : { ready: true })));
    const guessed = plan([d], EMPTY_LOG, 40);
    expect(guessed.every((x) => !x.measured && x.minutes === 9)).toBe(true);
    const texts = new Map(["a", "b", "c", "d", "e"].map((n) => [`k/${n}`, { minutes: 5, ids: [] }]));
    const legs = propose(choicesFrom([d], EMPTY_LOG, texts), 40);
    expect(legs).toHaveLength(5);
    expect(legs.every((x) => x.measured && x.minutes === 5)).toBe(true);
  });
});
