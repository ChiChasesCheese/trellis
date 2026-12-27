import { describe, expect, it } from "vitest";
import { after, again, freshPass, marksOf, nextRound, tally } from "./pass";
import { axisOf, follow, landing } from "./swipe";

describe("a pass", () => {
  const ids = ["a", "b", "c"];
  it("goes on to the next unmarked card and comes back for skipped ones", () => {
    expect(after(ids, { a: 3 }, "a")).toBe("b");
    expect(after(ids, { b: 1, c: 3 }, "c")).toBe("a");
    expect(after(ids, { a: 3, b: 1, c: 3 }, "c")).toBeNull();
    expect(after(["a"], { a: 1 }, "a")).toBeNull();
  });
  it("adds up, and starts again with what was missed", () => {
    const marks = { a: 3, b: 1, c: 2 } as const;
    expect(tally(ids, marks)).toEqual({ 1: ["b"], 2: ["c"], 3: ["a"] });
    expect(after(ids, again(marks), "a")).toBe("b");
    expect(after(ids, { ...again(marks), b: 3 }, "b")).toBe("c");
  });
  it("counts what the journal holds, and not what an earlier round left there", () => {
    const tries = { a: { g: 3, at: 10 }, b: { g: 1, at: 11 }, c: { g: 2, at: 1 } } as const;
    const pass = freshPass(5);
    expect(marksOf(ids, tries, pass)).toEqual({ a: 3, b: 1 });
    const round = nextRound(ids, tries, pass, { a: 3 });
    expect(marksOf(ids, tries, round)).toEqual({ a: 3 });
    expect(marksOf(ids, { ...tries, b: { g: 3, at: 20 } }, round)).toEqual({ a: 3, b: 3 });
    const { a: _undone, ...left } = tries;
    expect(marksOf(ids, left, round)).toEqual({});
  });
});

describe("a swipe", () => {
  it("lets scrolling win a doubt", () => {
    expect(axisOf(4, 4)).toBeNull();
    expect(axisOf(20, 18)).toBe("y");
    expect(axisOf(-20, 6)).toBe("x");
  });
  it("turns on distance or on speed, and resists where there is no neighbour", () => {
    expect(landing(-120, 600, 390)).toBe(1);
    expect(landing(60, 80, 390)).toBe(-1);
    expect(landing(-60, 600, 390)).toBe(0);
    expect(follow(90, false, true)).toBe(30);
    expect(follow(-90, false, true)).toBe(-90);
  });
});
