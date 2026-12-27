// The stacks that are off the table: the one on the tray, and any still on their way back.
import { HAND_MS, writeHand, writeTray, type Hand } from "./scene/hand";
import { Paper, stackKey, type Instances, type TableInstances } from "./scene/instances";
import type { TableScene } from "./scene/scene";
import type { PlacedStack } from "./table/subject";
import type { Table } from "./table/table";
import type { Camera, Viewport } from "./view/camera";
import type { TrayPlan } from "./view/tray";

/** For each card of a stack, in order, whether it is studied; null when that is not known (yet). */
export type Seen = (subject: string, stack: string) => readonly boolean[] | null;
/** `stack`: index in the subject's layout; -1 is the subject itself. */
export interface Spot {
  subject: string;
  stack: number;
}

export class Hands {
  all: Hand[] = [];
  private table: Table = { subjects: [], bounds: { x: 0, z: 0, w: 1, d: 1 } };
  private at: Pick<TableInstances, "first" | "shade"> = { first: new Map(), shade: new Map() };

  constructor(private scene: TableScene, private ask: () => void) {}

  /** the stack on the tray, or on its way there */
  get up(): Hand | undefined {
    return this.all.find((h) => h.to === 1);
  }

  setTable(table: Table, at: TableInstances): void {
    this.table = table;
    this.at = at;
    for (const h of this.all) {
      h.stack = table.subjects[h.subject]?.layout?.stacks.find((k) => k.id === h.stack.id) ?? h.stack;
      this.hide(h, true);
    }
  }
  /** Lifts a stack onto the tray; any other goes back to its place. */
  lift(spot: Spot | null, plan: TrayPlan | null, scroll: number, snap: boolean): void {
    const subject = this.table.subjects.findIndex((s) => s.id === spot?.subject);
    const stack = spot ? this.table.subjects[subject]?.layout?.stacks[spot.stack] : undefined;
    const same = (h: Hand) => h.subject === subject && h.stack.id === stack?.id;
    for (const h of this.all) if (!same(h)) h.to = 0;
    if (stack && plan) {
      const had = this.all.find(same);
      if (had) Object.assign(had, { stack, plan, scroll, to: 1 });
      else {
        const h: Hand = { stack, subject, first: 0, plan, scroll, p: 0, to: 1, over: -1 };
        this.all.push(h);
        this.hide(h, true);
      }
    }
    if (snap) this.settle();
    this.ask();
  }
  setOver(i: number): void {
    const h = this.up;
    if (h && h.over !== i) ((h.over = i), this.ask());
  }
  setScroll(y: number): void {
    const h = this.up;
    if (h && h.scroll !== y) ((h.scroll = y), this.ask());
  }

  /** Moves on by `dt` milliseconds; true while there is more to come. */
  step(dt: number): boolean {
    let busy = false;
    for (const h of this.all) {
      if (h.p === h.to) continue;
      h.p = Math.min(1, Math.max(0, h.p + (h.to ? dt : -dt) / HAND_MS));
      busy = true;
    }
    this.drop();
    return busy;
  }
  settle(): void {
    for (const h of this.all) h.p = h.to;
    this.drop();
  }
  write(camera: Camera, view: Viewport, seen: Seen, tray: Instances, sheets: Instances): void {
    for (const h of this.all) {
      if (h.to) writeTray(h, camera, view, tray);
      const known = seen(this.table.subjects[h.subject]?.id ?? "", h.stack.id);
      const studied = (i: number) => (known ? known[i] : i < h.stack.studied);
      if (h.plan.strips.length) writeHand(h, camera, view, (i) => (studied(i) ? Paper.studied : Paper.plain), sheets);
    }
  }

  /** puts back what has arrived on the table */
  private drop(): void {
    const home = this.all.filter((h) => !h.to && !h.p);
    if (!home.length) return;
    this.all = this.all.filter((h) => !home.includes(h));
    for (const h of home) this.hide(h, false);
  }
  private hide(h: Hand, on: boolean): void {
    const key = stackKey(h.subject, this.indexOf(h.subject, h.stack));
    const first = this.at.first.get(key);
    const shade = this.at.shade.get(key);
    if (first === undefined || shade === undefined) return;
    h.first = first;
    this.scene.setHidden("sheets", first, h.stack.cards + (h.stack.weak ? 1 : 0), on);
    this.scene.setHidden("shadows", shade, 2, on);
  }
  private indexOf(subject: number, stack: PlacedStack): number {
    return this.table.subjects[subject]?.layout?.stacks.findIndex((s) => s.id === stack.id) ?? -1;
  }
}
