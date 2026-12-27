// The table at work: it holds what is on it, and draws a frame only when the view, a stack in motion or the thing pointed
// at has changed. The component tells it where the reader is.
import { Drive } from "./drive";
import { Hands, type Seen, type Spot } from "./hands";
import { Ink, tableInstances } from "./scene/instances";
import type { Palette } from "./scene/palette";
import { looseSet, type TableScene } from "./scene/scene";
import { footprint, SHEET } from "./table/measure";
import type { Subject, Table } from "./table/table";
import { ease } from "./view/flight";
import { boxOf, type Box, type Point, type Viewport } from "./view/camera";
import { placeLabels, type Label } from "./view/labels";
import { riseOf } from "./view/optics";
import { pick, type Hit } from "./view/pick";
import { cardBox, type TrayPlan } from "./view/tray";

/** how long the other subjects take to step back when one is opened */
const FADE_MS = 240;
const FADE = 0.62;

export class Engine {
  readonly drive = new Drive(() => this.ask());
  readonly hands: Hands;
  private table: Table = { subjects: [], bounds: { x: 0, z: 0, w: 1, d: 1 } };
  private open: string | null = null;
  /** the subject the others step back for; stays while they come forward again */
  private front: string | null = null;
  private seen: Seen = () => null;
  private fade = { now: 0, to: 0 };
  private hover: Spot | null = null;
  private cursor: Spot | null = null;
  private loose = looseSet();
  private raf = 0;
  private last = 0;
  private awake = false;
  private lost = false;
  private still = false;
  /** screen areas under controls: no names there */
  private taken: Box[] = [];

  constructor(private scene: TableScene, private write: (labels: Label[], dealt: number) => void) {
    this.hands = new Hands(scene, () => this.ask());
  }

  // ---- what it is told

  setTable(table: Table, seen: Seen): void {
    this.table = table;
    this.seen = seen;
    this.drive.setGround(table.bounds, this.subject(this.open));
    const x = tableInstances(table, seen);
    this.scene.setTable(x.sheets, x.flats, x.shadows);
    this.hands.setTable(table, x);
    this.ask();
  }
  setColours(p: Palette): void {
    this.scene.setColours(p);
    this.ask();
  }
  setView(v: Viewport): void {
    this.drive.setView(v);
  }
  setTaken(b: Box[]): void {
    this.taken = b;
    this.ask();
  }
  setStill(on: boolean): void {
    this.still = on;
    this.drive.snap = on || !this.awake;
  }
  setAwake(on: boolean): void {
    this.awake = on;
    this.setStill(this.still);
    if (on) return this.ask();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.drive.settle();
    this.hands.settle();
    this.fade.now = this.fade.to;
  }
  setLost(on: boolean): void {
    this.lost = on;
    if (!on) this.ask();
  }
  setOpen(id: string | null, snap: boolean): void {
    this.open = id;
    if (id) this.front = id;
    this.fade.to = id ? 1 : 0;
    if (snap || this.drive.snap) this.fade.now = this.fade.to;
    this.drive.setOpen(this.subject(id), snap);
  }
  setHover(s: Spot | null): void {
    if (s?.subject === this.hover?.subject && s?.stack === this.hover?.stack) return;
    this.hover = s;
    this.ask();
  }
  setCursor(s: Spot | null): void {
    this.cursor = s;
    this.ask();
  }
  lift(spot: Spot | null, plan: TrayPlan | null, snap: boolean): void {
    this.hands.lift(spot, plan, 0, snap || this.drive.snap);
  }

  // ---- what it is asked

  pick(at: Point): Hit | null {
    return this.drive.view.w ? pick(this.table, this.drive.camera, this.drive.view, at) : null;
  }
  /** Where a node, or a card of the stack on the tray, is on the screen: the reading page grows out of there. */
  boxOf(id: string, card: number): Box | null {
    const { camera, view } = this.drive;
    if (!view.w) return null;
    const s = this.subject(this.open);
    const whole = s ? null : this.subject(id);
    if (whole) return boxOf(camera, view, whole.rect);
    const up = this.hands.up;
    if (up?.stack.id === id && up.plan.strips.length) {
      const i = Math.min(up.plan.strips.length - 1, Math.max(0, card));
      return up.over?.card === i ? up.over.box : cardBox(up.plan, i, up.scroll);
    }
    const same = (x: { id: string }) => x.id === id;
    const k = s?.layout?.stacks.find(same);
    if (k) return boxOf(camera, view, footprint(k), riseOf(k.cards, camera.ppu));
    const part = s?.layout?.sections.find(same) ?? s?.layout?.bands.find(same);
    return part ? boxOf(camera, view, part) : null;
  }

  // ---- frames

  /** draws at once: the page is about to be photographed for a transition */
  now(): void {
    if (this.awake && !this.lost && this.drive.view.w) this.draw();
  }
  private ask(): void {
    if (this.awake && !this.lost && !this.raf) this.raf = requestAnimationFrame(this.tick);
  }
  private tick = (t: number): void => {
    this.raf = 0;
    const dt = this.last && t - this.last < 100 ? t - this.last : 1000 / 60;
    const busy = [this.drive.step(dt), this.hands.step(dt), this.stepFade(dt)].includes(true);
    if (this.drive.view.w) this.draw();
    this.last = busy ? t : 0;
    if (busy) this.ask();
  };
  private stepFade(dt: number): boolean {
    const gap = this.fade.to - this.fade.now;
    const step = dt / FADE_MS;
    this.fade.now = Math.abs(gap) <= step ? this.fade.to : this.fade.now + Math.sign(gap) * step;
    return gap !== 0;
  }

  private draw(): void {
    const { loose, hands, table } = this;
    const { camera, view } = this.drive;
    loose.marks.n = loose.tray.n = loose.hand.n = 0;
    for (const h of hands.all) this.ring(h.stack, h.to ? 2 : 1);
    this.point(this.hover, 1.5);
    this.point(this.cursor, 2.5);
    hands.write(camera, view, this.seen, loose.tray, loose.hand);
    const list = hands.still?.plan.list;
    this.scene.draw({
      camera, view, loose,
      open: this.fade.now > 0 ? table.subjects.findIndex((s) => s.id === this.front) : -1,
      fade: ease(this.fade.now) * FADE,
      clip: list ? [list.y, list.y + list.h] : [0, view.h],
    });
    this.write(placeLabels({ table, camera, view, front: this.front, lean: ease(this.fade.now), open: this.open, point: this.hover ?? this.cursor, taken: [...this.taken, ...hands.covered(camera, view)], lifted: hands.all.map((h) => h.stack.id) }), hands.dealt);
  }
  private point(at: Spot | null, width: number): void {
    const s = at && this.subject(at.subject);
    const k = s?.layout?.stacks[at?.stack ?? -1];
    if (k) this.ring(k, width);
    else if (s && !this.open) this.loose.marks.add([s.rect.x + s.rect.w / 2, 0, s.rect.z + s.rect.d / 2, 0], [s.rect.w, s.rect.d, 0.48, -width], [Ink.none, Ink.ink, 1, -1]);
  }
  private ring(k: { x: number; z: number }, width: number): void {
    this.loose.marks.add([k.x, 0, k.z, 0], [SHEET.w + 0.2, SHEET.d + 0.2, 0.12, -width], [Ink.wash, Ink.ink, 1, -1]);
  }
  private subject(id: string | null): Subject | undefined {
    return this.table.subjects.find((s) => s.id === id);
  }
  dispose(): void {
    cancelAnimationFrame(this.raf);
    this.awake = false;
    this.scene.dispose();
  }
}
