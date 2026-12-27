// "Where the hand stops is where it stays" (every map): events, then time and everything the page may still tell the table.
import { describe, expect, it, vi } from "vitest";
import { Drive } from "./drive";
import { lay } from "./testkit";
import { listen, type Wishes } from "./ui/gestures";
import { planeAt } from "./view/camera";
import { FACE_PPU } from "./view/labels";
import { pitchOf, thickOf } from "./view/optics";

const view = { w: 1440, h: 849 };
const desk = lay();
const make = () => {
  const d = new Drive(() => {});
  d.setGround(desk);
  d.setView(view);
  d.snap = false;
  return d;
};
/** a second passes, the table is laid again with the same places, the card texts arrive */
const wait = (d: Drive) => {
  for (let i = 0; i < 60; i++) d.step(16);
  d.setGround(lay());
  for (let i = 0; i < 60; i++) d.step(16);
};
const s0 = desk.subjects[0]!;
const room = { x: 24, y: 24, w: 980, h: 800 };

describe("where the hand stops", () => {
  it.each([[null], ["s0"]])("is where it stays, at every scale on the way in and out (open: %s)", (open) => {
    const d = make();
    d.setOpen(open, true);
    for (const f of [...Array(30).fill(1.12), ...Array(40).fill(1 / 1.12)] as number[]) {
      d.zoomTo({ x: 400, y: 300 }, f);
      const at = d.camera;
      wait(d);
      expect(d.camera).toEqual(at);
      d.pan(37, -21);
      const then = d.camera;
      wait(d);
      expect(d.camera).toEqual(then);
    }
  });
  it("stays with a stack on the tray, even when that stack was moved out of sight, and after it is put back", () => {
    const d = make();
    d.setOpen("s0", true);
    const id = s0.layout!.stacks[8]!.id;
    d.hold(id, room, true);
    d.pan(900, 300);
    const at = d.camera;
    d.hold(id, room, false); // the texts have arrived, the tray is planned anew
    wait(d);
    expect(d.camera).toEqual(at);
    d.release();
    wait(d);
    expect(d.camera).toEqual(at);
  });
  it("takes a flight over at once, from where the picture is", () => {
    const d = make();
    d.setOpen("s0", false);
    d.step(80);
    const mid = d.camera;
    d.pan(10, 0);
    expect(d.camera.ppu).toBe(mid.ppu);
    expect(d.moving).toBe(false);
  });
  it("pans one to one under a plain wheel, and says when there is nowhere to go", () => {
    const d = make();
    expect(d.pan(0, 100)).toBe(false);
    d.setOpen("s0", true);
    const p = planeAt(d.camera, view, 700, 400);
    expect(d.pan(60, 50)).toBe(true);
    const q = planeAt(d.camera, view, 640, 350);
    expect([q.x, q.z].map((n) => n.toFixed(1))).toEqual([p.x, p.z].map((n) => n.toFixed(1)));
  });
});

describe("choosing", () => {
  it("keeps the scale where names can be read, and comes closer where they cannot", () => {
    const d = make();
    d.setOpen("s0", true);
    const id = s0.layout!.stacks[1]!.id;
    const { ppu } = d.camera;
    d.hold(id, room, true);
    expect(d.camera.ppu).toBe(ppu);
    d.release();
    d.goTo(s0.layout!.sections[1]!, true);
    expect(d.camera.ppu).toBe(ppu);
    d.goWhole();
    d.settle();
    if (d.camera.ppu < FACE_PPU) {
      d.hold(id, room, true);
      expect(d.camera.ppu).toBeGreaterThanOrEqual(FACE_PPU);
    }
  });
  it("a sheet of the subject next door that can be read does not move the table", () => {
    const d = make();
    d.setOpen("s0", true);
    const k = desk.subjects[1]!.layout!.stacks[0]!;
    d.zoomTo({ x: 700, y: 400 }, 1.01);
    d.camera = { x: k.x, z: k.z, ppu: 50 };
    d.pan(1, 0);
    const at = d.camera;
    d.setOpen("s1", false, true);
    d.hold(k.id, room, false);
    d.settle();
    expect(d.camera).toEqual(at);
  });
});

it("the look follows the scale evenly: no step changes the lean or the height of a stack by much", () => {
  for (let ppu = 3; ppu < 140; ppu *= 1.05) {
    expect(Math.abs(pitchOf(ppu * 1.05) - pitchOf(ppu))).toBeLessThan(0.04);
    const height = (p: number) => p * thickOf(p);
    expect(height(ppu * 1.05)).toBeGreaterThanOrEqual(height(ppu) * 0.999);
  }
});

describe("the wheel", () => {
  const setup = () => {
    const el = document.createElement("div");
    document.body.append(el);
    const w = { drag: vi.fn(), pan: vi.fn(), zoom: vi.fn(), point: vi.fn(), press: vi.fn() } satisfies Wishes;
    listen(el, w);
    return { el, w };
  };
  it("pans both ways, and zooms only when asked to", () => {
    const { el, w } = setup();
    el.dispatchEvent(new WheelEvent("wheel", { deltaX: 5, deltaY: 120, bubbles: true }));
    expect(w.pan).toHaveBeenCalledWith(5, 120);
    expect(w.zoom).not.toHaveBeenCalled();
    el.dispatchEvent(new WheelEvent("wheel", { deltaY: -10, ctrlKey: true, clientX: 30, clientY: 40, bubbles: true }));
    expect(w.zoom.mock.calls[0]![0]).toEqual({ x: 30, y: 40 });
    expect(w.zoom.mock.calls[0]![1]).toBeCloseTo(Math.exp(0.1), 5);
    expect(w.pan).toHaveBeenCalledTimes(1);
  });
  it("presses on the click, once, and not after a drag", () => {
    const { el, w } = setup();
    const at = (type: string, x: number) => el.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: 5, button: 0, bubbles: true }));
    el.setPointerCapture = () => {};
    el.hasPointerCapture = () => true;
    at("pointerdown", 5);
    at("pointerup", 5);
    expect(w.press).not.toHaveBeenCalled();
    at("click", 5);
    expect(w.press).toHaveBeenCalledTimes(1);
    at("pointerdown", 5);
    at("pointermove", 60);
    at("pointerup", 60);
    at("click", 60);
    expect(w.press).toHaveBeenCalledTimes(1);
  });
});
