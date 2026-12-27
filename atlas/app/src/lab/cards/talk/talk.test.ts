import { describe, expect, it } from "vitest";
import { clock, paceAt, targetOf } from "./timing";
import { check, end, judge, note, pause, ready, resume, shortPlan, spoken, start, toTalk, total, turn } from "./session";

describe("a rehearsal", () => {
  it("asks, times only the speaking, and ends in a summary", () => {
    let s = start(ready("a"), ["a", "b"], 1000);
    s = check(s, 31_000);
    expect(s).toMatchObject({ phase: "check", laps: { a: 30_000 } });
    s = judge(s, true, 90_000);
    expect(s).toMatchObject({ phase: "say", card: "b", stuck: ["a"], since: 90_000 });
    s = judge(check(note(s, " 先说结论 "), 100_000), false, 101_000);
    expect(s.phase).toBe("sum");
    expect(total(s)).toBe(40_000);
    expect(toTalk(s, { node: "n", domain: "d", now: 5 }, (id) => id.toUpperCase())).toEqual({ node: "n", domain: "d", at: 5, ms: 40_000, asked: expect.any(Array), missed: ["a"], text: "B\n先说结论" });
  });
  it("does not count a pause", () => {
    let s = pause(start(ready("a"), ["a"], 0), 10_000);
    expect(spoken(s, 99_000)).toBe(10_000);
    s = resume(s, 100_000);
    expect(spoken(s, 105_000)).toBe(15_000);
  });
  it("lets the reader jump: a skipped question comes back, a repeated one is heard afresh", () => {
    let s = turn(start(ready("a"), ["a", "b", "c"], 0), "c", 1000);
    s = judge(check(s, 2000), true, 2000);
    expect(s.card).toBe("a");
    s = turn(s, "c", 3000);
    expect(s.laps).toEqual({});
    expect(s.stuck).toEqual([]);
    expect(turn(s, "x", 0).plan).toEqual(["a", "b", "c", "x"]);
  });
  it("ending early keeps what was answered, or nothing", () => {
    const s = start(ready("a"), ["a", "b"], 0);
    expect(end(s).phase).toBe("ready");
    expect(end(judge(check(s, 1000), false, 1000)).phase).toBe("sum");
  });
  it("moving between cards before the start does not start it", () => {
    expect(turn(ready("a"), "b", 0)).toMatchObject({ phase: "ready", card: "b" });
  });
  it("makes a short round of the weakest, in teaching order", () => {
    expect(shortPlan(["a", "b", "c", "d"], 2, ["d"], (id) => id === "b")).toEqual(["b", "d"]);
  });
});

describe("the pace", () => {
  it("fits the answer, within reason", () => {
    expect(targetOf("短")).toBe(40_000);
    expect(targetOf("字".repeat(800))).toBe(100_000);
    expect(targetOf("字".repeat(9000))).toBe(150_000);
    expect(targetOf("```\n" + "x".repeat(9000) + "\n```")).toBe(40_000);
  });
  it("walks through the three parts and then stops", () => {
    expect([0, 20_000, 80_000, 130_000].map((t) => paceAt(t, 100_000))).toEqual([
      { share: 0, part: 0, over: false },
      { share: 0.2, part: 1, over: false },
      { share: 0.8, part: 2, over: false },
      { share: 1, part: 2, over: true },
    ]);
    expect(clock(65_000)).toBe("1:05");
  });
});
