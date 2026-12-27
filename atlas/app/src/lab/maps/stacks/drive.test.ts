import { describe, expect, it } from "vitest";
import { Drive } from "./drive";
import { Names } from "./names";
import { footprint } from "./table/measure";
import type { Table } from "./table/table";
import { lay } from "./testkit";
import { boxOf, type Viewport } from "./view/camera";
import { beyond } from "./view/beyond";
import { FACE_PPU } from "./view/labels";

const desk = lay();
const phone = lay(0.3);
const wide: Viewport = { w: 1440, h: 849 };
const small: Viewport = { w: 390, h: 780 };
const make = (view = wide, table: Table = desk) => {
  const d = new Drive(() => {});
  d.setGround(table);
  d.setView(view);
  return d;
};
const inRoom = (d: Drive, t: Table, id: string, room = { x: 0, y: 0, ...d.view }) => {
  const k = t.subjects.flatMap((s) => s.layout!.stacks).find((k) => k.id === id)!;
  const b = boxOf(d.camera, d.view, footprint(k));
  return b.x >= room.x - 1 && b.x + b.w <= room.x + room.w + 1 && b.y >= room.y - 1 && b.y + b.h <= room.y + room.h + 1;
};
const close = (d: Drive, c: Drive["camera"]) => (["x", "z", "ppu"] as const).forEach((k) => expect(d.camera[k]).toBeCloseTo(c[k], 6));

describe("the camera", () => {
  it.each([wide, { w: 1280, h: 669 }, small])("opens every subject where its sheets can be read ($w x $h)", (view) => {
    const t = view === small ? phone : desk;
    const d = make(view, t);
    for (const s of t.subjects) {
      d.setOpen(s.id, true);
      expect(d.camera.ppu, s.id).toBeGreaterThanOrEqual(FACE_PPU);
      expect(inRoom(d, t, s.layout!.stacks[0]!.id), s.id).toBe(true);
    }
  });
  it("shows the whole subject when asked", () => {
    const d = make();
    d.setOpen("s0", true);
    d.goWhole();
    const b = boxOf(d.camera, wide, desk.subjects[0]!.layout!.sections.at(-1)!);
    expect(b.x > 0 && b.y > 0 && b.x + b.w < wide.w && b.y + b.h < wide.h).toBe(true);
  });
  it("has the reader's own view back when the window is as it was", () => {
    const d = make();
    d.setOpen("s0", true);
    d.zoomTo({ x: 900, y: 500 }, 1.7);
    d.drag({ x: 500, y: 500 }, { x: 380, y: 410 });
    const own = d.camera;
    for (const w of [1060, 700]) d.setView({ ...wide, w });
    d.setView(small);
    d.setGround(phone);
    d.setView(wide);
    d.setGround(desk);
    close(d, own);
  });
  it("keeps the open stack in sight through a turn of the phone, and has the first view back", () => {
    const d = make();
    d.setOpen("s0", true);
    const id = desk.subjects[0]!.layout!.stacks[90]!.id;
    const room = { x: 20, y: 20, w: 1000, h: 780 };
    d.hold(id, room, true);
    const had = d.camera;
    d.setView(small);
    d.setGround(phone);
    const low = { x: 10, y: 10, w: 370, h: 300 };
    d.hold(id, low, true);
    expect(inRoom(d, phone, id, low)).toBe(true);
    d.setView(wide);
    d.setGround(desk);
    d.hold(id, room, true);
    close(d, had);
  });
  it("comes back from a stack to where it was opened, unless the reader has moved the table", () => {
    const d = make();
    d.setOpen("s0", true);
    const from = d.camera;
    const near = desk.subjects[0]!.layout!.stacks.find((k) => inRoom(d, desk, k.id))!.id;
    const room = { x: 700, y: 400, w: 700, h: 400 };
    d.hold(near, room, true);
    expect(d.camera).not.toEqual(from);
    d.release();
    close(d, from);
    d.hold(near, room, true);
    d.drag({ x: 0, y: 0 }, { x: -50, y: 0 });
    const moved = d.camera;
    d.release();
    expect(d.camera).toEqual(moved);
  });
  it("never lets go of the table, and centres it again when all is in sight", () => {
    const d = make();
    const home = d.camera;
    for (const f of [1, 1.6, 4]) {
      d.zoomTo({ x: 700, y: 400 }, f);
      for (const [x, y] of [[9e3, 9e3], [-9e3, -9e3], [9e3, -9e3]] as const) {
        d.drag({ x: 0, y: 0 }, { x, y });
        const b = boxOf(d.camera, wide, desk.bounds);
        expect(Math.min(b.x + b.w, wide.w) - Math.max(b.x, 0)).toBeGreaterThan(wide.w * 0.3);
        expect(Math.min(b.y + b.h, wide.h) - Math.max(b.y, 0)).toBeGreaterThan(wide.h * 0.3);
      }
    }
    d.zoomTo({ x: 200, y: 200 }, 0.01);
    expect(d.camera.ppu).toBeCloseTo(home.ppu, 6);
    expect(Math.abs(d.camera.x - home.x)).toBeLessThan(0.5);
  });
  it("says how many parts lie past each edge", () => {
    const d = make();
    d.setOpen("s0", true);
    const parts = desk.subjects[0]!.layout!.sections;
    const n = beyond(parts, d.camera, wide);
    expect([n.left, n.up]).toEqual([0, 0]);
    expect(n.right + n.down).toBeGreaterThan(0);
    d.goWhole();
    expect(beyond(parts, d.camera, wide)).toEqual({ left: 0, right: 0, up: 0, down: 0 });
  });
});

it("names come in over time, for the subject in the middle too", () => {
  const n = new Names();
  const r = desk.subjects[1]!.rect;
  const at = { x: r.x + r.w / 2, z: r.z + r.d / 2 };
  expect(n.step(16, false, null, desk, { ...at, ppu: 4 })).toBe(false);
  expect(n.step(16, false, null, desk, { ...at, ppu: 50 })).toBe(true);
  expect(n.inner).toBe(desk.subjects[1]!.id);
  for (let i = 0; i < 12; i++) n.step(16, false, null, desk, { ...at, ppu: 50 });
  expect([n.parts.now, n.faces.now]).toEqual([1, 1]);
  expect(n.step(16, true, null, desk, { ...at, ppu: 12 })).toBe(false);
  expect(n.faces.now).toBe(0);
});
