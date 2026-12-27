import { describe, expect, it } from "vitest";
import type { CardLine } from "../../../contract";
import { postureOf, postures } from "./posture";
import { cardAt, endsSeen, lengthOf, readShare, screenOn } from "./reading";

const node = (seen: string[], hold: number | null, flags: string[] = []) => ({ seenIds: new Set(seen), hold, flags });
const tried = (g: 1 | 2 | 3) => ({ c: { g, at: 1 } });

describe("which cards ask", () => {
  it("asks once, at the start, on new material", () => {
    expect([0, 1, 2].map((i) => postureOf("c", i, node([], null), {}).kind)).toEqual(["ask", "tell", "tell"]);
  });
  it("asks about what was learnt and is fading, folds what is solid", () => {
    expect(postureOf("c", 3, node(["c"], 0.7), {})).toEqual({ kind: "ask", why: "fading" });
    expect(postureOf("c", 3, node(["c"], 0.97), {})).toEqual({ kind: "fold", why: "solid" });
    expect(postureOf("c", 3, node(["c"], 0.97, ["weak"]), {}).kind).toBe("ask");
    expect(postureOf("c", 3, node(["c"], null), {}).why).toBe("learnt");
  });
  it("the last try here outranks Anki", () => {
    expect(postureOf("c", 3, node(["c"], 1), tried(1))).toEqual({ kind: "ask", why: "missed" });
    expect(postureOf("c", 0, node([], null), tried(3))).toEqual({ kind: "fold", why: "had" });
  });
  it("does not need a snapshot", () => {
    expect(postureOf("c", 1, { seenIds: null, hold: null, flags: [] }, {}).kind).toBe("tell");
  });
  it("the reader can ask for every card, or for none", () => {
    const cards = [{ id: "a" }, { id: "b" }] as CardLine[];
    expect(postures(cards, node([], null), {}, "all").map((x) => x.kind)).toEqual(["ask", "ask"]);
    expect(postures(cards, node([], null), {}, "none").map((x) => x.kind)).toEqual(["tell", "tell"]);
  });
});

describe("reading", () => {
  const spans = [{ top: -900, bottom: -100 }, { top: -100, bottom: 700 }, { top: 700, bottom: 1500 }];
  it("knows the card under the reading line", () => {
    expect(cardAt(spans, 800)).toBe(1);
    expect(cardAt([{ top: 400, bottom: 900 }], 800)).toBe(0);
  });
  it("measures how far each card has been read", () => {
    expect(readShare(spans, 800).map((x) => Math.round(x * 1000) / 1000)).toEqual([1, 0.405, 0]);
  });
  it("counts a card as read when its end is on screen, not when a jump went over it", () => {
    expect(endsSeen([{ top: -900, bottom: -100 }, { top: -100, bottom: 28 }, { top: 28, bottom: 700 }, { top: 700, bottom: 1500 }], 800, 28)).toEqual([false, false, true, false]);
  });
  it("stops a page-down at the next open question", () => {
    expect(screenOn(1000, [], 28)).toBe(860);
    expect(screenOn(1000, [-50, 500], 28)).toBe(472);
    expect(screenOn(1000, [28, 1200], 28)).toBe(860);
  });
  it("does not count code by the character", () => {
    expect(lengthOf({ q: "", a: "```\n" + "x".repeat(5000) + "\n```" })).toBe(120);
  });
});
