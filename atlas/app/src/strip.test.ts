import { describe, expect, it } from "vitest";
import { pct, reachLevel, stripHtml, stripLabel, ticks } from "./strip";
import { heatCells, heatLevel } from "./heat";

describe("reachLevel", () => {
  it("has no level without cards", () => expect(reachLevel(0, 0)).toBe(-1));
  it("0 when nothing studied (or no snapshot)", () => {
    expect(reachLevel(0, 10)).toBe(0);
    expect(reachLevel(null, 10)).toBe(0);
  });
  it("steps at 1/4, 1/2, 3/4 and all", () => {
    expect(reachLevel(1, 100)).toBe(1);
    expect(reachLevel(24, 100)).toBe(1);
    expect(reachLevel(25, 100)).toBe(2);
    expect(reachLevel(49, 100)).toBe(2);
    expect(reachLevel(50, 100)).toBe(3);
    expect(reachLevel(74, 100)).toBe(3);
    expect(reachLevel(75, 100)).toBe(4);
    expect(reachLevel(99, 100)).toBe(4);
    expect(reachLevel(100, 100)).toBe(5);
  });
});

describe("ticks", () => {
  it("is one tick per card when it fits", () => expect(ticks(3, 8, 12)).toEqual({ n: 8, on: 3, per: null }));
  it("shares ticks over the budget and says so", () => {
    expect(ticks(50, 100, 12)).toEqual({ n: 12, on: 6, per: 8 });
    expect(stripLabel(50, 100, 12)).toBe("学过 50 / 100，每格约 8 张");
  });
  it("never rounds a started node to empty or an unfinished one to full", () => {
    expect(ticks(1, 1000, 12).on).toBe(1);
    expect(ticks(999, 1000, 12).on).toBe(11);
    expect(ticks(1000, 1000, 12).on).toBe(12);
    expect(ticks(0, 1000, 12).on).toBe(0);
  });
  it("has none when there are no cards", () => expect(ticks(0, 0, 12).n).toBe(0));
  it("never exceeds the budget", () => {
    for (const max of [12, 14, 24, 28, 32]) expect(ticks(5, 5000, max).n).toBe(max);
  });
  it("html strip escapes and carries the same ticks", () => {
    const h = stripHtml(2, 4, 12);
    expect((h.match(/<i/g) ?? []).length).toBe(4);
    expect((h.match(/class="on"/g) ?? []).length).toBe(2);
    expect(stripHtml(0, 0, 12)).toContain("strip--bare");
  });
  it("formats percentages", () => {
    expect(pct(0.961)).toBe("96%");
    expect(pct(null)).toBe("–");
  });
});

describe("heat", () => {
  it("spans 26 week columns ending at the end date", () => {
    const cells = heatCells({ "2026-11-28": 5 }, "2026-11-28");
    expect(cells.at(-1)).toMatchObject({ date: "2026-11-28", value: 5, row: 5 }); // a Saturday
    expect(cells[0]!.row).toBe(0);
    expect(cells.at(-1)!.col).toBe(25);
    expect(cells.length).toBeGreaterThan(25 * 7);
    expect(cells.length).toBeLessThanOrEqual(26 * 7);
  });
  it("levels", () => {
    expect([0, 1, 14, 15, 39, 40, 79, 80, 139, 140].map(heatLevel)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4, 5]);
  });
});
