import { describe, expect, it } from "vitest";
import { heatCells, heatMonths } from "./heat";

const months = (end: string) => heatMonths(heatCells({}, end));

describe("heatMonths", () => {
  it("drops a first month whose name would run into the next one", () => {
    expect(months("2026-12-26")[0]).toEqual({ col: 1, month: 7 }); // starts on Monday 29 June
  });
  it("keeps a first month with room for its name, and never crowds two", () => {
    for (let d = Date.UTC(2026, 0, 1); d < Date.UTC(2027, 0, 1); d += 86400000) {
      const m = months(new Date(d).toISOString().slice(0, 10));
      m.slice(1).forEach((x, i) => expect(x.col - m[i]!.col).toBeGreaterThanOrEqual(3));
      expect(m.length).toBeGreaterThanOrEqual(6);
    }
  });
});
