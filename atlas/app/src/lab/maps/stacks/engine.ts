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
import { placeLabels, type Label, type RouteStop } from "./view/labels";
import { riseOf } from "./view/optics";
import { pick, type Hit } from "./view/pick";
import { Fade, Names } from "./names";
import { beyond, type Beyond } from "./view/beyond";
import { cardBox, isNarrow, type TrayPlan } from "./view/tray";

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
  private fade = new Fade(FADE_MS);
  private names = new Names();
  private stops: readonly RouteStop[] = [];
  private hover: Spot | null = null;
  private cursor: Spot | null = null;
  private loose = looseSet();
  private raf = 0;
  private last = 0;
  private awake = false;
  private lost = false;
  private still = false;
  /** screen areas under controls: no names there */
  private taken = new Map<string, Box[]>();
  /** told whenever the view is at rest */
  onRest: ((b: Beyond | null) => void) | null = null;

  constructor(private scene: TableScene, private write: (labels: Label[], dealt: number, tray: Box | null) => void) {
    this.hands = new Hands(scene, () => this.ask());
  }

  // ---- what it is told

  setTable(table: Table, seen: Seen): void {
    this.table = table;
    this.seen = seen;
    this.drive.setGround(table);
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
  setTaken(by: string, b: Box[]): void {
    if (!b.length && !this.taken.get(by)?.length) return;
    this.taken.set(by, b);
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
    for (const f of [this.fade, this.names.parts, this.names.faces]) f.now = f.to;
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
    this.drive.setOpen(id, snap);
  }
  setHover(s: Spot | null): void {
    if (s?.subject === this.hover?.subject && s?.stack === this.hover?.stack) return;
    this.hover = s;
    this.ask();
  }
  setStops(s: readonly RouteStop[]): void {
    this.stops = s;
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
    const { snap } = this.drive;
    const busy = [this.drive.step(dt), this.hands.step(dt), this.fade.step(dt, snap), this.names.step(dt, snap, this.open, this.table, this.drive.camera)].includes(true);
    if (this.drive.view.w) this.draw();
    this.last = busy ? t : 0;
    if (busy) this.ask();
  };
  /** what the tray leaves of the window */
  private beside(tray: Box | null): Viewport {
    const { view } = this.drive;
    return !tray ? view : isNarrow(view) ? { w: view.w, h: tray.y } : { w: tray.x, h: view.h };
  }
  /** how many parts of the open subject lie out of sight, on each side */
  beyond(): Beyond | null {
    const layout = this.subject(this.open)?.layout;
    return layout && !this.hands.up && !this.drive.moving && this.drive.view.w ? beyond(layout.sections, this.drive.camera, this.drive.view) : null;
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
    const tray = hands.up?.plan.tray ?? null;
    this.write(placeLabels({ table, camera, view, beside: this.beside(tray), inner: this.names.inner, parts: this.names.parts.now, faces: this.names.faces.now, stops: this.stops, front: this.front, lean: ease(this.fade.now), open: this.open, point: this.hover ?? this.cursor, taken: [...this.taken.values()].flat(), flown: hands.covered(camera, view), lifted: hands.all.map((h) => h.stack.id) }), hands.dealt, tray);
    if (!this.drive.moving) this.onRest?.(this.beyond());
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
