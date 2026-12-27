import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Engine } from "./engine";
import { isDown, isUp, newHand, stepHand } from "./scene/hand";
import { Paper, tableInstances } from "./scene/instances";
import type { TableScene } from "./scene/scene";
import { lay } from "./testkit";
import { questionOf, shortName } from "./ui/words";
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
  const hand = (n: number) => newHand({ ...table.subjects[0]!.layout!.stacks[1]!, cards: n }, 0, planTray({ w: 1440, h: 850 }, 90, Array.from({ length: n }, () => "a"), false), 0);
  it("leave in order and are all dealt within 300 ms, however many there are", () => {
    for (const n of [1, 5, 40]) {
      const h = hand(n);
      stepHand(h, 60);
      h.sheets.slice(1).forEach((x, i) => expect(x.x).toBeLessThanOrEqual(h.sheets[i]!.x));
      for (let t = 60; t < 300; t += 16) stepHand(h, 16);
      expect(isUp(h)).toBe(true);
    }
  });
  it("turn round on the way without a jump", () => {
    const h = hand(6);
    let most = 0;
    for (let t = 0; t < 700; t += 8) {
      if (t === 96) Object.assign(h, { to: 0, since: 0 });
      const had = h.sheets.map((x) => x.x);
      stepHand(h, 8);
      most = Math.max(most, ...h.sheets.map((x, i) => Math.abs(x.x - had[i]!)));
    }
    expect(most).toBeLessThan(0.11);
    expect(isDown(h)).toBe(true);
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

describe("the words on a card", () => {
  it("are its question without the markup", () => {
    expect(questionOf("**什么是** ISR，<b>为什么</b>需要它？")).toBe("什么是 ISR， 为什么 需要它？");
    expect(questionOf("{{c1::日志}}压实")).toBe("＿＿＿压实");
  });
  it("are cut where a name can end", () => {
    expect(shortName("跟随者副本（follower repl…")).toBe("跟随者副本…");
    expect(shortName("幂等键怎么设计")).toBe("幂等键怎么设计");
  });
});
