import { describe, expect, it, vi } from "vitest";
import { Commands, keycaps, nameOf, resolve, type Command } from "./commands";
import { Journal } from "./journal";
import { underway } from "./route";
import { EMPTY_LOG } from "./journal";
import { hrefOf, NO_MEMORY, parsePlace, remember, step, type Place } from "./place";
import { directionOf, readRecipe, writeRecipe, type Shelf } from "./recipe";

const card: Place = { at: "card", domain: "kafka", node: "a.b", card: "c/1" };

describe("place", () => {
  it("every place survives its URL", () => {
    const all: Place[] = [{ at: "home" }, { at: "making" }, { at: "map", domain: null, node: null }, { at: "map", domain: "k", node: null }, { at: "map", domain: "k", node: "x y" }, card, { ...card, card: null }];
    for (const p of all) expect(parsePlace(hrefOf(p))).toEqual(p);
  });
  it("flip goes to the same thing and comes back to the same card", () => {
    const mem = remember(NO_MEMORY, card);
    const map = step(card, { do: "flip" }, mem);
    expect(map).toEqual({ at: "map", domain: "kafka", node: "a.b" });
    expect(step(map, { do: "flip" }, mem)).toEqual(card);
    expect(step({ at: "map", domain: "kafka", node: "other" }, { do: "flip" }, mem)).toEqual({ at: "card", domain: "kafka", node: "other", card: null });
  });
  it("out always reaches home", () => {
    let p: Place = card;
    for (let i = 0; i < 4; i++) p = step(p, { do: "out" });
    expect(p).toEqual({ at: "home" });
  });
});

describe("commands", () => {
  const cmd = (id: string, keys: string[], when?: Command["when"]): Command => ({ id, keys, when, name: { zh: id, en: id }, group: "go", run: () => {} });
  it("reads a press, and leaves Chinese input alone", () => {
    expect(nameOf({ key: "？" })).toBe("?");
    expect(nameOf({ key: "K", shiftKey: true })).toBe("shift+k");
    expect(nameOf({ key: "k", metaKey: true })).toBe("mod+k");
    expect(nameOf({ key: "ArrowUp", shiftKey: true })).toBe("shift+arrowup");
    expect(nameOf({ key: "Enter", keyCode: 229 })).toBeNull();
    expect(nameOf({ key: "j", isComposing: true })).toBeNull();
    expect(nameOf({ key: "о", code: "KeyJ" })).toBe("j");
  });
  it("sequences, scope, newest wins, and the off switch", () => {
    const cs = [cmd("home", ["g h"]), cmd("a", ["j"]), cmd("b", ["j"], (p) => p.at === "card"), cmd("pal", ["mod+k"])];
    expect(resolve(cs, "g", card, null)).toMatchObject({ pending: "g" });
    expect(resolve(cs, "h", card, "g")).toMatchObject({ hit: { id: "home" } });
    expect(resolve(cs, "j", card, null)).toMatchObject({ hit: { id: "b" } });
    expect(resolve(cs, "j", { at: "home" }, null)).toMatchObject({ hit: { id: "a" } });
    expect(resolve(cs, "j", card, null, false)).toBeNull();
    expect(resolve(cs, "mod+k", card, null, false)).toMatchObject({ hit: { id: "pal" } });
  });
  it("a set goes away with its owner", () => {
    const c = new Commands();
    const off = c.add([cmd("x", ["x"])]);
    expect(c.find("x")).toBeTruthy();
    off();
    expect(c.find("x")).toBeUndefined();
  });
  it("shows keys as printed", () => expect([keycaps("mod+k", true), keycaps("g h", true), keycaps("+", true)]).toEqual([["⌘", "K"], ["G", "H"], ["+"]]));
});

describe("journal", () => {
  it("undoes one change at a time and keeps places", () => {
    const store = { getItem: () => null, setItem: vi.fn() };
    const j = new Journal(store);
    j.grade("c", 1, "graded");
    j.visit("k", "n", "N");
    expect(j.undo()).toBe("graded");
    expect(j.get().tries).toEqual({});
    expect(j.get().recent).toHaveLength(1);
    expect(j.undo()).toBeNull();
    expect(store.setItem).toHaveBeenCalled();
  });
  it("a broken store is an empty journal", () => expect(new Journal({ getItem: () => "{oops", setItem: () => {} }).get().talks).toEqual([]));
});

describe("recipe", () => {
  const part = (id: string, slot: string) => ({ id, slot, order: 1, name: { zh: "", en: "" }, why: { zh: "", en: "" }, load: async () => ({ default: () => null }) }) as any;
  const r = { home: "h", map: "m", card: "c", companion: "n", look: "l" };
  const shelf: Shelf = {
    parts: { home: [part("h", "home")], map: [part("m", "map"), part("m2", "map")], card: [part("c", "card")], companion: [part("n", "companion")] },
    looks: [{ id: "l", order: 1, name: { zh: "", en: "" }, why: { zh: "", en: "" } }],
    directions: [{ id: "one", name: { zh: "", en: "" }, why: { zh: "", en: "" }, recipe: r }, { id: "two", name: { zh: "", en: "" }, why: { zh: "", en: "" }, recipe: { ...r, map: "m2" } }],
  };
  it("round-trips, names a direction, ignores nonsense, keeps other parameters", () => {
    const two = shelf.directions[1]!.recipe;
    expect(writeRecipe(shelf, two, "?data=x")).toBe("?data=x&d=two");
    expect(readRecipe(shelf, "?d=two")).toEqual(two);
    expect(readRecipe(shelf, "?map=nope")).toEqual(r);
    expect(readRecipe(shelf, "", { map: "m2" }).map).toBe("m2");
    expect(readRecipe(shelf, "?d=one", { map: "m2" })).toEqual(r);
    expect(directionOf(shelf, r)?.id).toBe("one");
  });
});

describe("route", () => {
  const stops = ["a", "b"].map((node) => ({ domain: "k", node, title: node, lang: "zh" }));
  const log = { ...EMPTY_LOG, route: { at: 100, stops }, recent: [{ domain: "k", node: "a", title: "a", at: 150 }] };
  it("knows this stop, the next, and what has been opened since it began", () => {
    expect(underway(log, { domain: "k", node: "a" }, 200)).toMatchObject({ i: 0, next: { node: "b" }, opened: [true, false] });
    expect(underway(log, { domain: "k", node: "b" }, 200)).toMatchObject({ i: 1, next: null });
  });
  it("away from it, next is the first stop not opened; after half a day there is no route", () => {
    expect(underway(log, { domain: "z", node: "q" }, 200)).toMatchObject({ i: -1, next: { node: "b" } });
    expect(underway(log, null, 100 + 13 * 3600_000)).toBeNull();
  });
});

describe("journal, kept safe", () => {
  const box = (raw: string | null = null) => ({ raw, getItem() { return this.raw; }, setItem(_: string, v: string) { this.raw = v; } });
  it("two tabs add to one journal", () => {
    const store = box();
    const [a, b] = [new Journal(store), new Journal(store)];
    a.grade("one", 3);
    b.grade("two", 1);
    a.pref("open", true);
    expect(Object.keys(new Journal(store).get().tries)).toEqual(["one", "two"]);
    expect(a.get().tries.two!.g).toBe(1);
  });
  it("undo takes back one thing and leaves what came after", () => {
    const j = new Journal(null);
    j.grade("one", 1);
    j.grade("one", 3, "grade");
    j.set(() => ({ route: { at: 1, stops: [{ domain: "d", node: "n", title: "N", lang: "zh" }] } }));
    j.pref("open", true);
    j.grade("two", 2);
    expect(j.undo()).toBe("grade");
    expect(j.get().tries.one!.g).toBe(1);
    expect(j.get()).toMatchObject({ prefs: { open: true }, route: { at: 1 }, tries: { two: { g: 2 } } });
  });
  it("undo takes back a rehearsal and a bookmark", () => {
    const j = new Journal(null);
    const t = { node: "n", domain: "d", at: 5, ms: 1, asked: [], missed: [] };
    j.talk(t, "talk");
    j.talk({ ...t, at: 6 });
    j.undo();
    expect(j.get().talks.map((x) => x.at)).toEqual([6]);
    j.mark("c", { domain: "d", node: "n", label: "C" }, "mark");
    j.undo();
    expect(j.get().marks).toEqual({});
  });
  it("damaged entries are dropped, the rest is kept", () => {
    const raw = JSON.stringify({ v: 1, talks: null, recent: [null, { domain: "d", node: "n", title: "N", at: 1 }], tries: { a: { g: 9, at: 1 }, b: { g: 2, at: 1 } }, route: { at: 1, stops: [{ domain: "d" }] }, prefs: 3 });
    expect(new Journal(box(raw)).get()).toEqual({ ...EMPTY_LOG, recent: [{ domain: "d", node: "n", title: "N", at: 1 }], tries: { b: { g: 2, at: 1 } } });
    for (const bad of ["{", "7", "null", "[]"]) expect(new Journal(box(bad)).get()).toEqual(EMPTY_LOG);
  });
});
