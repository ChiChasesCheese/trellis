import { describe, expect, it } from "vitest";
import { wheelOf } from "./wheel";

const e = (over: Partial<WheelEvent>) => ({ deltaX: 0, deltaY: 0, deltaMode: 0, ctrlKey: false, metaKey: false, shiftKey: false, ...over });
describe("a wheel on a map", () => {
  it("moves, and never zooms by itself", () => {
    expect(wheelOf(e({ deltaY: 120 }))).toEqual({ kind: "pan", dx: 0, dy: 120 });
    expect(wheelOf(e({ deltaX: 8, deltaY: -3 }))).toEqual({ kind: "pan", dx: 8, dy: -3 });
    expect(wheelOf(e({ deltaY: 3, deltaMode: 1 }))).toEqual({ kind: "pan", dx: 0, dy: 48 });
    expect(wheelOf(e({ deltaY: 50, shiftKey: true }))).toEqual({ kind: "pan", dx: 50, dy: 0 });
  });
  it("zooms when asked, a little at a time", () => {
    const f = (d: number, k: "ctrlKey" | "metaKey" = "ctrlKey") => (wheelOf(e({ deltaY: d, [k]: true })) as { factor: number }).factor;
    expect(f(-4)).toBeCloseTo(1.041, 2);
    expect(f(-4) * f(4)).toBeCloseTo(1);
    expect(f(-900, "metaKey")).toBeLessThan(1.18);
  });
});
