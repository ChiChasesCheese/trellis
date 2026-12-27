// Moves the camera: openings, flights, drags and steps. It keeps what the reader asked to see (view/aim.ts) and works the
// camera out from that, and asks for a frame when the view changes.
import { footprint, SUBJECT_HEAD, type Rect } from "./table/measure";
import type { Subject, Table } from "./table/table";
import { keepOver, ownView, resume, type Aim } from "./view/aim";
import { boxOf, bring, dragBy, fit, planeAt, project, reveal, zoomAt, type Box, type Camera, type Point, type Viewport } from "./view/camera";
import { flight, type Flight } from "./view/flight";
import { FACE_PPU } from "./view/labels";
import { riseOf } from "./view/optics";
import { isNarrow } from "./view/tray";

const MAX_PPU = 150;
/** a section fitted to the view grows no larger than this */
const PART_PPU = 96;
/** a subject opens at this size when all of it at once would be too small to read */
const READ_PPU = 45;
/** of the bare edge of a mat, this much may lie outside a fitted view */
const MARGIN = 0.7;
const MOST_MS = 300;
const ACROSS_MS = 150;

export class Drive {
  camera: Camera = { x: 0, z: 0, ppu: 1 };
  view: Viewport = { w: 0, h: 0 };
  /** true: arrive at once (motion is off, or nobody is looking) */
  snap = true;
  private table: Table = { subjects: [], bounds: { x: 0, z: 0, w: 1, d: 1 } };
  private openId: string | null = null;
  private aim: Aim = { at: "start" };
  /** where the reader was in each subject they have looked round in */
  private left = new Map<string, Aim>();
  /** the stack on the tray, and what the tray leaves of the view */
  private held: { stack: string; room: Box } | null = null;
  /** what to go back to when the tray closes */
  private before: Aim | null = null;
  private trip: { flight: Flight; to: Camera; from: number } | null = null;

  constructor(private ask: () => void) {}

  /** The table was laid again: a view under way flies on to where its aim is now, one at rest stays over what it showed. */
  setGround(table: Table): void {
    this.table = table;
    this.follow();
  }
  setView(v: Viewport): void {
    if (v.w === this.view.w && v.h === this.view.h) return;
    this.view = v;
    this.fly(this.sought(), true);
  }
  /** Another subject, or all of them. A subject opens where the reader left it, or where they were looking. */
  setOpen(id: string | null, snap: boolean): void {
    if (this.openId && this.openId !== id) this.left.set(this.openId, this.before ?? this.aim);
    const over = !this.openId && this.aim.at === "own" ? this.camera : null;
    this.openId = id;
    this.held = this.before = null;
    this.aim = (id && this.left.get(id)) || { at: "start" };
    const r = this.open?.rect;
    const whole = this.view.w ? this.start(true).ppu : 0;
    if (over && r && whole < FACE_PPU && over.ppu > whole * 1.15 && over.x > r.x && over.x < r.x + r.w && over.z > r.z && over.z < r.z + r.d)
      this.aim = ownView(this.kept({ ...over, ppu: Math.max(READ_PPU, over.ppu) }), this.view, this.table, this.open);
    this.fly(this.sought(), snap);
  }

  /** all of it, however small */
  goWhole(): void {
    if (this.held) return this.goOwn(this.start(true, this.held.room), false);
    this.before = null;
    this.aim = { at: "whole" };
    this.fly(this.start(true));
  }
  /** a section or a band: the whole of it, at a size its names can be read in */
  goTo(r: Rect, snap = false): void {
    this.goOwn(this.fitTo(r, PART_PPU), snap);
  }
  /** Brings a stack into `room` for the keyboard. */
  show(stack: string, room: Box, snap: boolean): void {
    const to = this.reach(this.goal(), stack, room, true);
    if (to !== this.goal()) this.goOwn(to, snap);
  }
  /** A stack is on the tray, which leaves `room`: it is brought there. The same stack again: only the window has changed. */
  hold(stack: string, room: Box, snap: boolean): void {
    const same = this.held?.stack === stack;
    if (!this.held) this.before = this.aim;
    this.held = { stack, room };
    if (same) return this.follow();
    const to = this.reach(this.goal(), stack, room, true);
    if (to === this.goal()) return;
    this.aim = ownView(to, this.view, this.table, this.open, stack);
    this.fly(to, snap);
  }
  /** Back to the view the tray was opened from, if the stack put back lies in it and the reader has not moved the table. */
  release(): void {
    const { held, before } = this;
    this.held = this.before = null;
    if (!held || !before) return;
    const to = this.cameraOf(before);
    if (this.reach(to, held.stack, this.room(), false) !== to) return;
    this.aim = before;
    this.fly(to);
  }

  drag(from: Point, to: Point): void {
    this.goOwn(dragBy(this.camera, this.view, from, to), true);
  }
  zoomTo(at: Point, factor: number): void {
    this.goOwn(this.zoomed(this.camera, at, factor), true);
  }
  /** a step for buttons and keys, from where a step still under way will end */
  nudge(factor: number, dx: number, dy: number): void {
    const r = this.held?.room ?? { x: 0, y: 0, ...this.view };
    const mid = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    this.goOwn(dragBy(this.zoomed(this.goal(), mid, factor), this.view, mid, { x: mid.x - dx * r.w, y: mid.y - dy * r.h }), false, 200);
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
  get moving(): boolean {
    return !!this.trip;
  }

  private get open(): Subject | undefined {
    return this.table.subjects.find((s) => s.id === this.openId);
  }
  /** where the camera is going, or is */
  private goal(): Camera {
    return this.trip?.to ?? this.camera;
  }
  /** what the aim comes to in this window; a stack on the tray is always in sight */
  private sought(): Camera {
    const c = this.cameraOf(this.aim);
    return this.held ? this.reach(c, this.held.stack, this.held.room, false) : c;
  }
  private cameraOf(a: Aim): Camera {
    if (!this.view.w) return this.camera;
    return a.at === "own" ? this.kept(resume(a, this.view, this.table)) : this.start(a.at === "whole");
  }
  private start(whole: boolean, room = this.room()): Camera {
    const s = this.open;
    if (!s) return fit(this.view, this.table.bounds, room, MAX_PPU, isNarrow(this.view) && !whole);
    // from its name to its last row: the name needs less room than from afar, and an empty edge none
    const above = Math.max(0, (s.layout?.head ?? SUBJECT_HEAD) - 2);
    const r: Rect = { x: s.rect.x + MARGIN, z: s.rect.z + above, w: s.rect.w - MARGIN * 2, d: Math.min(s.rect.d, s.layout?.bottom ?? s.rect.d) - above };
    const c = fit(this.view, r, room, MAX_PPU);
    return whole || c.ppu >= FACE_PPU ? c : this.fromStart({ ...c, ppu: READ_PPU }, r);
  }
  /** The beginning of `r` in the top left corner; its left edge, which leans outwards further down, stays in sight. */
  private fromStart(c: Camera, r: Rect): Camera {
    const v = this.view;
    const at = bring(c, v, r.x, r.z, { x: 12, y: 28 });
    const low = Math.min(r.z + r.d, planeAt(at, v, 0, v.h).z);
    const [left, one] = [project(at, v, r.x, 0, low).x, project(at, v, r.x + 1, 0, low).x];
    const b = boxOf(at, v, { ...r, d: low - r.z });
    const spare = Math.max(0, (v.w - b.w) / 2 - 12);
    return { ...at, x: at.x - (12 + spare - left) / (one - left) };
  }
  /** The window or the table has changed under the same aim. */
  private follow(): void {
    if (!this.view.w) return;
    const [to, now] = [this.sought(), this.goal()];
    if (Math.abs(to.x - now.x) + Math.abs(to.z - now.z) + Math.abs(to.ppu - now.ppu) > 1e-6) this.fly(to, !this.trip);
  }
  /** the reader moves the table */
  private goOwn(c: Camera, snap: boolean, most?: number): void {
    if (!this.view.w) return;
    const to = this.kept(c);
    this.before = null;
    this.aim = ownView(to, this.view, this.table, this.open);
    this.fly(to, snap, most);
  }
  /** `c`, moved just enough to have the stack in the room; one that lies far outside comes to the middle */
  private reach(c: Camera, stack: string, room: Box, centre: boolean): Camera {
    const k = this.open?.layout?.stacks.find((k) => k.id === stack);
    if (!k || !this.view.w) return c;
    const rise = riseOf(k.cards, c.ppu);
    const b = boxOf(c, this.view, footprint(k), rise);
    const far = (from: number, size: number, start: number, room: number) => from + size < start - room * 0.3 || from > start + room * 1.3;
    if (centre && (far(b.x, b.w, room.x, room.w) || far(b.y, b.h, room.y, room.h))) return bring(c, this.view, k.x, k.z, { x: room.x + room.w / 2, y: room.y + room.h / 2 });
    return reveal(c, this.view, footprint(k), room, rise);
  }
  private fly(goal: Camera, snap = false, most = MOST_MS): void {
    if (!this.view.w) return;
    if (snap || this.snap) ((this.camera = goal), (this.trip = null));
    else {
      // right across the table takes a little longer, or the eye loses the way
      const { bounds } = this.table;
      const across = Math.hypot(goal.x - this.camera.x, goal.z - this.camera.z) / Math.max(bounds.w, bounds.d);
      const more = most === MOST_MS ? ACROSS_MS * Math.min(1, Math.max(0, across * 2 - 1)) : 0;
      this.trip = { flight: flight(this.camera, goal, this.view, most + more), to: goal, from: 0 };
    }
    this.ask();
  }
  private all(): number {
    return this.fitTo(this.table.bounds, MAX_PPU).ppu;
  }
  private zoomed(c: Camera, at: Point, factor: number): Camera {
    return zoomAt(c, this.view, at, Math.min(MAX_PPU, Math.max(this.all(), c.ppu * factor)));
  }
  private kept(c: Camera): Camera {
    const all = this.all();
    return keepOver({ ...c, ppu: Math.min(MAX_PPU, Math.max(all, c.ppu)) }, this.view, this.table.bounds, this.held?.room ?? this.room(), all);
  }
  private room(): Box {
    const pad = isNarrow(this.view) ? 6 : 16;
    return { x: pad, y: pad, w: this.view.w - pad * 2, h: this.view.h - pad * 2 - (pad === 6 ? 56 : 44) };
  }
  private fitTo(r: Rect, max: number): Camera {
    return fit(this.view, r, this.room(), max);
  }
}
