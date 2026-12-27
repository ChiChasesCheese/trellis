// The stacks that are off the table: the one on the tray, and any still on their way back.
import { isDown, isUp, newHand, settleHand, sheetBoxes, stepHand, writeHand, writeTray, type Hand } from "./scene/hand";
import { Paper, stackKey, type Instances, type TableInstances } from "./scene/instances";
import type { TableScene } from "./scene/scene";
import type { PlacedStack } from "./table/subject";
import type { Table } from "./table/table";
import type { Box, Camera, Viewport } from "./view/camera";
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
    for (const h of this.all) if (!same(h) && h.to) Object.assign(h, { to: 0, since: 0, over: null });
    if (stack && plan) {
      const had = this.all.find(same);
      if (had) Object.assign(had, { stack, plan, scroll, since: had.to ? had.since : 0, to: 1 });
      else {
        const h = newHand(stack, subject, plan, scroll);
        this.all.push(h);
        this.hide(h, true);
      }
    }
    if (snap) this.settle();
    this.ask();
  }
  /** the card pulled out to be read, and the box it then takes */
  setOver(over: { card: number; box: Box } | null): void {
    const h = this.up;
    if (h && h.over !== over) ((h.over = over), this.ask());
  }
  /** nothing is on its way: the list may be cut at its edges */
  get still(): Hand | undefined {
    const h = this.all.length === 1 ? this.all[0] : undefined;
    return h && isUp(h) ? h : undefined;
  }
  /** the tray, and any sheet still in the air: no names there */
  covered(camera: Camera, view: Viewport): Box[] {
    return this.all.flatMap((h) => [...(h.to ? [h.plan.tray] : []), ...(isUp(h) ? [] : sheetBoxes(h, camera, view))]);
  }
  /** 1 when the last card lies on the tray, 0 until just before: the words come with the paper they stand on */
  get dealt(): number {
    const h = this.up;
    return h ? Math.max(0, 1 - (1 - Math.min(h.tray.x, ...h.sheets.map((s) => s.x))) / 0.12) : 0;
  }
  setScroll(y: number): void {
    const h = this.up;
    if (h && h.scroll !== y) ((h.scroll = y), this.ask());
  }

  /** Moves on by `dt` milliseconds; true while there is more to come. */
  step(dt: number): boolean {
    const moving = this.all.filter((h) => !isUp(h));
    for (const h of moving) stepHand(h, dt);
    this.drop();
    return moving.length > 0;
  }
  settle(): void {
    this.all.forEach(settleHand);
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
    const home = this.all.filter(isDown);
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
    this.scene.setHidden("shadows", shade, 1, on);
  }
  private indexOf(subject: number, stack: PlacedStack): number {
    return this.table.subjects[subject]?.layout?.stacks.findIndex((s) => s.id === stack.id) ?? -1;
  }
}
