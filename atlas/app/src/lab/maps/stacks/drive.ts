// Moves the camera: openings, flights, drags and steps. It keeps what the reader asked to see (view/aim.ts) and works the
// camera out from that, and asks for a frame when the view changes.
import { footprint, type Rect } from "./table/measure";
import type { Subject, Table } from "./table/table";
import { keepOver, ownView, resume, type Aim } from "./view/aim";
import { MAX_PPU, READ_PPU, startOf } from "./view/start";
import { boxOf, bring, dragBy, fit, project, reveal, zoomAt, type Box, type Camera, type Point, type Viewport } from "./view/camera";
import { flight, type Flight } from "./view/flight";
import { FACE_PPU } from "./view/labels";
import { riseOf } from "./view/optics";
import { isNarrow } from "./view/tray";

const MOST_MS = 290;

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
  /** the stack on the tray, and what the tray leaves of the view. `rest`: the window the reader last moved the table in;
   * in that one it stays where they left it. `gone`: they moved the stack out of sight. */
  private held: { stack: string; room: Box; rest?: string; gone?: boolean } | null = null;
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
  /** Another subject, or all of them. A subject opens where the reader left it, or where they were looking; `stay`: a stack
   * in it has been chosen, and the view moves only as far as that asks for. */
  setOpen(id: string | null, snap: boolean, stay = false): void {
    if (this.openId && this.openId !== id) this.left.set(this.openId, this.before ?? this.aim);
    const over = !this.openId && this.aim.at === "own" ? this.camera : null;
    this.openId = id;
    this.held = this.before = null;
    if (id && stay && this.view.w) {
      this.aim = ownView(this.goal(), this.view, this.table, this.open);
      return;
    }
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
  /** A section or a band: into sight as it is, and closer only when its names could not be read. */
  goTo(r: Rect, snap = false): void {
    const room = this.held?.room ?? this.room();
    this.goOwn(reveal(this.closer(this.goal(), r.x, r.z), this.view, r, room), snap);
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
    this.held = { ...(same ? this.held : null), stack, room };
    if (same) return this.follow();
    const k = this.stackOf(stack);
    const to = this.reach(k ? this.closer(this.goal(), k.x, k.z) : this.goal(), stack, room, true);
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
  /** by so many pixels; false when the table has nowhere to go, all of it being in view */
  pan(dx: number, dy: number): boolean {
    if (this.camera.ppu <= this.all() * 1.001) return false;
    const mid = { x: this.view.w / 2, y: this.view.h / 2 };
    this.drag(mid, { x: mid.x - dx, y: mid.y - dy });
    return true;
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
    const { held } = this;
    return held && !held.gone && held.rest !== this.windowOf(held.room) ? this.reach(c, held.stack, held.room, false) : c;
  }
  private windowOf(room: Box): string {
    return [this.view.w, this.view.h, room.w, room.h].map(Math.round).join();
  }
  private stackOf(id: string) {
    return this.open?.layout?.stacks.find((k) => k.id === id);
  }
  /** the same view, or one in which names can be read, with that point of the table where it was */
  private closer(c: Camera, x: number, z: number): Camera {
    return c.ppu >= FACE_PPU ? c : zoomAt(c, this.view, project(c, this.view, x, 0, z), READ_PPU);
  }
  private cameraOf(a: Aim): Camera {
    if (!this.view.w) return this.camera;
    if (a.at !== "own") return this.start(a.at === "whole");
    const c = resume(a, this.view, this.table);
    return c === a.camera ? c : this.kept(c);
  }
  private start(whole: boolean, room = this.room()): Camera {
    return startOf(this.view, this.table, this.open, whole, room);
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
    if (this.held) Object.assign(this.held, { rest: this.windowOf(this.held.room), gone: !this.inSight(to, this.held.stack, this.held.room) });
    this.fly(to, snap, most);
  }
  /** `c`, moved just enough to have the stack in the room; one that lies far outside comes to the middle */
  private reach(c: Camera, stack: string, room: Box, centre: boolean): Camera {
    const k = this.stackOf(stack);
    if (!k || !this.view.w) return c;
    const rise = riseOf(k.cards, c.ppu);
    const b = boxOf(c, this.view, footprint(k), rise);
    const far = (from: number, size: number, start: number, room: number) => from + size < start - room * 0.3 || from > start + room * 1.3;
    if (centre && (far(b.x, b.w, room.x, room.w) || far(b.y, b.h, room.y, room.h))) return bring(c, this.view, k.x, k.z, { x: room.x + room.w / 2, y: room.y + room.h / 2 });
    return reveal(c, this.view, footprint(k), room, rise);
  }
  private inSight(c: Camera, stack: string, room: Box): boolean {
    const k = this.stackOf(stack);
    const b = k && boxOf(c, this.view, footprint(k));
    return !!b && b.x + b.w > room.x && b.x < room.x + room.w && b.y + b.h > room.y && b.y < room.y + room.h;
  }
  private fly(goal: Camera, snap = false, most = MOST_MS): void {
    if (!this.view.w) return;
    if (snap || this.snap) ((this.camera = goal), (this.trip = null));
    else {
      this.trip = { flight: flight(this.camera, goal, this.view, most), to: goal, from: 0 };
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
