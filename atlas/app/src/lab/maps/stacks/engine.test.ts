import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Engine } from "./engine";
import { sheetProgress } from "./scene/hand";
import { Paper, tableInstances } from "./scene/instances";
import type { TableScene } from "./scene/scene";
import { lay } from "./testkit";
import { opening } from "./ui/opening";
import { planTray } from "./view/tray";

const table = lay();
const total = table.subjects.reduce((a, s) => a + s.layout!.stacks.reduce((b, k) => b + k.cards, 0), 0);
const kinds = (x: { c: Float32Array; n: number }, kind: number) => Array.from({ length: x.n }, (_, i) => x.c[i * 4]).filter((k) => k === kind).length;

describe("sheets", () => {
  it("are as many as the cards; a weak stack has a tab more", () => {
    const x = tableInstances(table, () => null).sheets;
    expect(x.n - kinds(x, Paper.tab)).toBe(total);
    expect(kinds(x, Paper.tab)).toBe(table.subjects.reduce((a, s) => a + s.layout!.stacks.filter((k) => k.weak).length, 0));
  });
  it("are green for the cards that are studied", () => {
    const studied = table.subjects.reduce((a, s) => a + s.layout!.stacks.reduce((b, k) => b + k.studied, 0), 0);
    expect(kinds(tableInstances(table, () => null).sheets, Paper.studied)).toBe(studied);
    expect(kinds(tableInstances(table, () => []).sheets, Paper.studied)).toBe(0);
  });
  it("leave one after the other and all arrive, there and back", () => {
    for (const to of [0, 1] as const) for (const i of [0, 4]) expect([sheetProgress(0, i, 5, to), sheetProgress(1, i, 5, to)]).toEqual([0, 1]);
    expect(sheetProgress(0.4, 0, 5, 1)).toBeGreaterThan(sheetProgress(0.4, 4, 5, 1));
  });
});

describe("the engine", () => {
  let queue: FrameRequestCallback[] = [];
  let now = 0;
  const draw = vi.fn();
  const hidden = vi.fn();
  const scene: TableScene = { setTable: vi.fn(), setHidden: hidden, setColours: vi.fn(), draw, dispose: vi.fn() };
  const run = (most = 200) => {
    let n = 0;
    while (queue.length && n < most) ((n += 1), (now += 16), queue.splice(0).forEach((f) => f(now)));
    return n;
  };
  const make = () => {
    const e = new Engine(scene, vi.fn());
    e.setTable(table, () => null);
    e.setView({ w: 1440, h: 850 });
    e.setAwake(true);
    e.setOpen(null, true);
    run();
    return e;
  };
  beforeEach(() => {
    queue = [];
    vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => queue.push(f));
    vi.stubGlobal("cancelAnimationFrame", () => (queue = []));
    draw.mockClear();
    hidden.mockClear();
  });
  afterEach(() => void vi.unstubAllGlobals());

  it("asks for no frame when nothing moves, and none asleep", () => {
    const e = make();
    expect(queue).toHaveLength(0);
    e.setOpen("s0", false);
    expect(run()).toBeLessThan(40);
    expect(queue).toHaveLength(0);
    e.setAwake(false);
    draw.mockClear();
    e.setOpen("s1", false);
    e.setCursor({ subject: "s1", stack: 0 });
    expect([queue.length, draw.mock.calls.length]).toEqual([0, 0]);
  });
  it("arrives in one frame when motion is off", () => {
    const e = make();
    e.setStill(true);
    e.setOpen("s0", false);
    expect(run()).toBe(1);
  });
  it("comes back to the view a stack was opened from, unless the reader has moved it", () => {
    const e = make();
    const from = e.drive.camera;
    e.drive.enter();
    e.drive.goTo(table.subjects[0]!.rect);
    run();
    expect(e.drive.camera).not.toEqual(from);
    e.drive.leave();
    run();
    expect(e.drive.camera).toEqual(from);
    e.drive.enter();
    e.drive.drag({ x: 0, y: 0 }, { x: 50, y: 0 });
    const moved = e.drive.camera;
    e.drive.leave();
    run();
    expect(e.drive.camera).toEqual(moved);
  });
  it("takes a lifted stack off the table and puts it back when it has returned", () => {
    const e = make();
    e.setOpen("s0", true);
    const stack = table.subjects[0]!.layout!.stacks.findIndex((k) => k.cards > 2);
    const plan = planTray({ w: 1440, h: 850 }, 90, ["a", "b", "c"], false);
    e.lift({ subject: "s0", stack }, plan, false);
    run();
    expect(hidden.mock.calls.every((c) => c[3] === true)).toBe(true);
    const id = table.subjects[0]!.layout!.stacks[stack]!.id;
    expect(e.boxOf(id, 1)!.x).toBe(plan.list.x);
    hidden.mockClear();
    e.lift(null, null, false);
    e.lift({ subject: "s0", stack }, plan, false); // changed their mind on the way
    run();
    expect(hidden).not.toHaveBeenCalled();
    e.lift(null, null, false);
    run();
    expect(hidden.mock.calls.map((c) => [c[0], c[3]])).toEqual([["sheets", false], ["shadows", false]]);
    expect(e.boxOf(id, 1)!.w).toBeLessThan(200);
  });
});

describe("the opening of a card", () => {
  it("goes on where its name stopped", () => {
    expect(opening("**什么是** ISR，为什么需要它？", "什么是 ISR…")).toBe("…，为什么需要它？");
    expect(opening("<b>幂等键</b>\n\n怎么设计", "幂等键")).toBe("怎么设计");
    expect(opening("{{c1::日志}}压实", "")).toBe("日志压实");
  });
});
