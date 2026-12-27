// Moves the camera: fits, flights, drags and steps. It knows what lies open, and asks for a frame when the view changes.
import { SUBJECT_HEAD, type Rect } from "./table/measure";
import type { Subject } from "./table/table";
import { bring, clampCamera, dragBy, fit, reveal, zoomAt, type Box, type Camera, type Limits, type Point, type Viewport } from "./view/camera";
import { flight, type Flight } from "./view/flight";
import { isNarrow } from "./view/tray";

const MAX_PPU = 150;
/** the names of an open subject's parts have room from here */
const NAMES_PPU = 25;
/** a section fitted to the view grows no larger than this */
const PART_PPU = 96;

export class Drive {
  camera: Camera = { x: 0, z: 0, ppu: 1 };
  view: Viewport = { w: 0, h: 0 };
  /** true: arrive at once (motion is off, or nobody is looking) */
  snap = true;
  /** true from the last whole-table or whole-subject fit until the reader moves: a resize then fits again */
  private home = true;
  private bounds: Rect = { x: 0, z: 0, w: 1, d: 1 };
  private open: Subject | undefined;
  private trip: { flight: Flight; from: number } | null = null;
  private before: { camera: Camera; home: boolean } | null = null;

  constructor(private ask: () => void) {}

  get moving(): boolean {
    return !!this.trip;
  }

  /** The table was laid again. The view stays with what the reader is looking at. */
  setGround(bounds: Rect, open: Subject | undefined): void {
    const had = this.open?.rect;
    const has = open?.rect;
    this.bounds = bounds;
    this.open = open;
    if (this.home && !this.trip) return this.goHome(true);
    if (!had || !has || (had.x === has.x && had.z === has.z)) return;
    if (this.home) this.goHome();
    else this.camera = { ...this.camera, x: this.camera.x + has.x - had.x, z: this.camera.z + has.z - had.z };
  }
  setView(v: Viewport): void {
    if (v.w === this.view.w && v.h === this.view.h) return;
    this.view = v;
    if (this.home) this.goHome(true);
    else this.camera = clampCamera(this.camera, this.limits());
    this.ask();
  }
  /** Another subject, or all of them. */
  setOpen(open: Subject | undefined, snap: boolean): void {
    this.open = open;
    this.before = null;
    this.goHome(snap);
  }

  /** `whole`: all of it, however small; else, on a phone, no smaller than the names of its parts need */
  goHome(snap = false, whole = false): void {
    const narrow = isNarrow(this.view);
    const s = this.open;
    if (!s) this.fly(this.fitTo(this.bounds, MAX_PPU, narrow && !whole), snap);
    else {
      // an open subject is fitted by what lies on it: its name needs less room than from afar, its empty edge none
      const above = SUBJECT_HEAD * 0.55;
      const r: Rect = { x: s.rect.x, z: s.rect.z + above, w: Math.min(s.rect.w, s.layout?.span ?? s.rect.w), d: Math.min(s.rect.d, s.layout?.bottom ?? s.rect.d) - above };
      const c = this.fitTo(r, MAX_PPU, narrow && !whole);
      const near = narrow && !whole && c.ppu < NAMES_PPU;
      this.fly(near ? bring({ ...c, ppu: NAMES_PPU }, this.view, s.rect.x, s.rect.z + SUBJECT_HEAD * 0.2, { x: 6, y: 4 }) : c, snap);
    }
    this.home = true;
  }
  /** a section or a band: the whole of it, at a size its names can be read in */
  goTo(r: Rect, snap = false): void {
    this.fly(this.fitTo(r, PART_PPU), snap);
  }
  show(r: Rect, room: Box, rise: number, snap: boolean): void {
    if (!this.view.w) return;
    const goal = this.goal();
    const to = reveal(goal, this.view, r, room, rise);
    if (to !== goal) this.fly(to, snap);
  }
  /** keeps the view to come back to when what is being opened is closed again */
  enter(): void {
    this.before = { camera: this.goal(), home: this.home };
  }
  /** goes back there, unless the reader has moved the table meanwhile */
  leave(): void {
    const b = this.before;
    this.before = null;
    if (!b) return;
    this.fly(b.camera);
    this.home = b.home;
  }

  drag(from: Point, to: Point): void {
    this.before = null;
    this.fly(dragBy(this.camera, this.view, from, to), true);
  }
  zoomTo(at: Point, factor: number): void {
    this.before = null;
    this.fly(this.zoomed(this.camera, at, factor), true);
  }
  /** a step for buttons and keys, from where a step still under way will end */
  nudge(factor: number, dx: number, dy: number): void {
    const { w, h } = this.view;
    this.before = null;
    const mid = { x: w / 2, y: h / 2 };
    this.fly(dragBy(this.zoomed(this.goal(), mid, factor), this.view, mid, { x: mid.x - dx * w, y: mid.y - dy * h }), false, 160);
  }

  /** Moves on by `dt` milliseconds; true while there is more to come. */
  step(dt: number): boolean {
    if (!this.trip) return false;
    this.trip.from += dt;
    const done = this.trip.from / this.trip.flight.ms;
    this.camera = this.trip.flight.at(done);
    if (done >= 1) this.trip = null;
    return !!this.trip;
  }
  settle(): void {
    this.camera = this.goal();
    this.trip = null;
  }

  /** where the camera is going, or is */
  private goal(): Camera {
    return this.trip ? this.trip.flight.at(1) : this.camera;
  }
  private fly(to: Camera, snap = false, most?: number): void {
    this.home = false;
    if (!this.view.w) return;
    const goal = clampCamera(to, this.limits());
    if (snap || this.snap) ((this.camera = goal), (this.trip = null));
    else this.trip = { flight: flight(this.camera, goal, this.view, most), from: 0 };
    this.ask();
  }
  private zoomed(c: Camera, at: Point, factor: number): Camera {
    const l = this.limits();
    return zoomAt(c, this.view, at, Math.min(l.max, Math.max(l.min, c.ppu * factor)));
  }
  private limits(): Limits {
    const all = this.view.w ? this.fitTo(this.bounds, MAX_PPU).ppu : 1;
    return { min: all * 0.85, max: MAX_PPU, bounds: this.bounds };
  }
  private fitTo(r: Rect, max: number, fill = false): Camera {
    const v = this.view;
    const narrow = isNarrow(v);
    const pad = narrow ? 6 : 16;
    return fit(v, r, { x: pad, y: pad, w: v.w - pad * 2, h: v.h - pad * 2 - (narrow ? 56 : 44) }, max, fill);
  }
}
