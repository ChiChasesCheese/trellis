import { describe, expect, it } from "vitest";
import { step, treeItems, type NavData } from "./mapnav";

const n = (key: string, children: NavData[] = [], fold = 0): NavData => ({ payload: { key, fold }, children });
const tree = n("root", [n("a", [n("a1"), n("a2")]), n("b", [n("b1")], 1), n("c")]);
const items = treeItems(tree);
const at = (key: string) => items.findIndex((i) => i.key === key);

describe("the map as a tree", () => {
  it("lists what shows, depth first, with its place among its siblings", () => {
    expect(items.map((i) => i.key)).toEqual(["root", "a", "a1", "a2", "b", "c"]);
    expect(items[at("a2")]).toMatchObject({ level: 3, pos: 2, size: 2, parent: at("a"), expanded: null });
    expect(items[at("b")]).toMatchObject({ expanded: false });
    expect(items[at("a")]).toMatchObject({ expanded: true });
  });

  it("walks with up, down, Home and End, and stops at the ends", () => {
    expect(step(items, at("a2"), "ArrowDown")).toEqual({ to: at("b") });
    expect(step(items, at("b"), "ArrowUp")).toEqual({ to: at("a2") });
    expect(step(items, 0, "ArrowUp")).toBeNull();
    expect(step(items, at("c"), "ArrowDown")).toBeNull();
    expect(step(items, at("a1"), "End")).toEqual({ to: at("c") });
    expect(step(items, at("a1"), "Home")).toEqual({ to: 0 });
  });

  it("right opens a folded node, then enters it; left closes an open one, else goes to the parent", () => {
    expect(step(items, at("b"), "ArrowRight")).toEqual({ toggle: at("b") });
    expect(step(items, at("a"), "ArrowRight")).toEqual({ to: at("a1") });
    expect(step(items, at("c"), "ArrowRight")).toBeNull();
    expect(step(items, at("a"), "ArrowLeft")).toEqual({ toggle: at("a") });
    expect(step(items, at("a1"), "ArrowLeft")).toEqual({ to: at("a") });
    expect(step(items, at("b"), "ArrowLeft")).toEqual({ to: 0 });
  });
});
