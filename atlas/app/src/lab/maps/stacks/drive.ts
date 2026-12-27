// Moves the camera: fits, flights, drags and steps. It knows what lies open, and asks for a frame when the view changes.
import { SUBJECT_HEAD, type Rect } from "./table/measure";
import type { Subject } from "./table/table";
import { bring, clampCamera, dragBy, fit, planeAt, project, reveal, zoomAt, type Box, type Camera, type Limits, type Point, type Viewport } from "./view/camera";
import { PHONE_PPU } from "./table/gutters";
import { flight, type Flight } from "./view/flight";
import { isNarrow } from "./view/tray";

const MAX_PPU = 150;
/** a section fitted to the view grows no larger than this */
const PART_PPU = 96;
/** of the bare edge of a mat, this much may lie outside a fitted view */
const MARGIN = 0.7;
const MOST_MS = 300;
const ACROSS_MS = 150;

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

  /** The table was laid again. The view stays with what the reader is looking at. */
  setGround(bounds: Rect, open: Subject | undefined): void {
    const had = this.open?.rect;
    const has = open?.rect;
    this.bounds = bounds;
    this.open = open;
    if (this.home && !this.trip && !open) return this.goHome(true);
    // what lies on the open subject has arrived, or it had to move: a fitted view follows without a jump
    if (this.home) return this.goHome();
    if (!had || !has || (had.x === has.x && had.z === has.z)) return;
     this.camera = { ...this.camera, x: this.camera.x + has.x - had.x, z: this.camera.z + has.z - had.z };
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

  /** `whole`: all of it, however small; else no smaller than the names of its parts need, from its beginning */
  goHome(snap = false, whole = false): void {
    const narrow = isNarrow(this.view);
    const s = this.open;
    if (!s) this.fly(this.fitTo(this.bounds, MAX_PPU, narrow && !whole), snap);
    else {
      // from its name to its last row: the name needs less room than from afar, and an empty edge none
      const above = Math.max(0, (s.layout?.head ?? SUBJECT_HEAD) - 2);
      const r: Rect = { x: s.rect.x + MARGIN, z: s.rect.z + above, w: s.rect.w - MARGIN * 2, d: Math.min(s.rect.d, s.layout?.bottom ?? s.rect.d) - above };
      const c = this.fitTo(r, MAX_PPU, narrow && !whole);
      const least = s.layout?.least ?? (narrow ? PHONE_PPU : 0);
      this.fly(!whole && c.ppu < least ? this.fromStart({ ...c, ppu: least }, r) : c, snap);
    }
    this.home = true;
  }
  /** The beginning of `r` in the top left corner; its left edge, which leans outwards further down, stays in sight. */
  private fromStart(c: Camera, r: Rect): Camera {
    const at = bring(c, this.view, r.x, r.z, { x: 6, y: 28 });
    const low = Math.min(r.z + r.d, planeAt(at, this.view, 0, this.view.h).z);
    const out = 6 - project(at, this.view, r.x, 0, low).x;
    return out > 0 ? { ...at, x: at.x - out / (project(at, this.view, r.x + 1, 0, low).x - project(at, this.view, r.x, 0, low).x) } : at;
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
  private fly(to: Camera, snap = false, most = MOST_MS): void {
    this.home = false;
    if (!this.view.w) return;
    const goal = clampCamera(to, this.limits());
    if (snap || this.snap) ((this.camera = goal), (this.trip = null));
    else {
      // right across the table takes a little longer, or the eye loses the way
      const across = Math.hypot(goal.x - this.camera.x, goal.z - this.camera.z) / Math.max(this.bounds.w, this.bounds.d);
      const more = most === MOST_MS ? ACROSS_MS * Math.min(1, Math.max(0, across * 2 - 1)) : 0;
      this.trip = { flight: flight(this.camera, goal, this.view, most + more), from: 0 };
    }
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
