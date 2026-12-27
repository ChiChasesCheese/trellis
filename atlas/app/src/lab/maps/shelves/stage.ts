// The live picture: a canvas for marks, a pool of elements for words, and the view they share. It draws when something
// changed and at no other time.
import { easeOut, between, type Size, type View } from "./camera";
import { placeLabels, TWO_LINES, type Label } from "./labels";
import { paint, type Scene } from "./paint";
import { CELL } from "./plate";
import { readSkin, type Skin } from "./skin";

export interface Words {
  /** the two lines of a subject: its name and what the lens says of it */
  subject: (id: string) => { title: string; note: string; lang: string };
  langOf: (domain: string) => string;
}

export class Stage {
  size: Size = { w: 0, h: 0 };
  view: View = { x: 0, y: 0, k: 1 };
  /** where a flight is going: a second key press starts from there */
  goal: View | null = null;
  onView: (v: View) => void = () => {};
  private pool: HTMLElement[] = [];
  private used = new Map<string, HTMLElement>();
  private tip: HTMLElement;
  private g: CanvasRenderingContext2D | null;
  private skin: Skin | null = null;
  private frame = 0;
  private flight = 0;

  constructor(private canvas: HTMLCanvasElement, private words: HTMLElement, private scene: Scene, private text: Words) {
    this.g = canvas.getContext("2d");
    this.tip = words.appendChild(document.createElement("div"));
    this.tip.className = "shelves-tip";
  }
  measure(): boolean {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return false;
    const dpr = this.dpr;
    if (w === this.size.w && h === this.size.h && this.canvas.width === Math.round(w * dpr)) return false;
    this.size = { w, h };
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    return true;
  }
  private get dpr() {
    return Math.min(2, devicePixelRatio || 1);
  }
  set(scene: Partial<Scene>, text?: Words): void {
    this.scene = { ...this.scene, ...scene };
    if (text) this.text = text;
    this.ask();
  }
  recolour(): void {
    this.skin = readSkin(this.canvas);
    this.ask();
  }
  /** one frame, soon */
  ask(): void {
    if (!this.frame) this.frame = requestAnimationFrame(() => this.draw());
  }
  look(v: View): void {
    this.halt();
    this.view = v;
    this.ask();
  }
  /** Flies to a view; a new flight starts from wherever the last one is. */
  fly(to: View, ms: number, done?: () => void): void {
    this.halt();
    if (ms <= 0) {
      this.look(to);
      return done?.();
    }
    const from = this.view;
    const t0 = performance.now();
    this.goal = to;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / ms));
      this.view = between(from, to, easeOut(t));
      this.flight = t < 1 ? requestAnimationFrame(tick) : 0;
      if (t === 1) this.goal = null;
      this.draw();
      if (t === 1) done?.();
    };
    this.flight = requestAnimationFrame(tick);
  }
  halt(): void {
    cancelAnimationFrame(this.flight);
    this.flight = 0;
    this.goal = null;
  }
  sleep(): void {
    if (this.goal) this.view = this.goal;
    this.halt();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }
  draw(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (!this.size.w) return;
    this.skin ??= readSkin(this.canvas);
    if (this.g) paint(this.g, this.size, this.dpr, this.view, this.scene, this.skin, !this.flight);
    const labels = placeLabels(this.scene.plate, this.scene.sheets, this.view, this.size);
    this.write(labels);
    this.point(labels);
    this.onView(this.view);
  }
  private write(labels: Label[]): void {
    const keep = new Set(labels.map((l) => `${l.domain}/${l.key}`));
    for (const [key, el] of this.used) if (!keep.has(key)) (el.hidden = true), this.pool.push(el), this.used.delete(key);
    for (const l of labels) {
      const key = `${l.domain}/${l.key}`;
      let el = this.used.get(key);
      if (!el) {
        el = this.pool.pop() ?? this.words.appendChild(document.createElement("span"));
        el.hidden = false;
        el.lang = this.text.langOf(l.domain);
        this.used.set(key, el);
        el.replaceChildren();
        if (l.cell) el.textContent = l.cell.n.title;
      }
      if (!l.cell) this.name(el, l.domain);
      const cls = `shelves-w is-${l.kind} s${l.size}${l.kind === "subject" && this.view.k < TWO_LINES ? " is-brief" : ""}${this.scene.open && this.scene.open !== l.domain ? " is-off" : ""}${l.key === this.scene.selected ? " is-on" : ""}`;
      if (el.className !== cls) el.className = cls;
      el.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px)`;
      const w = `${Math.floor(l.w)}px`;
      if (el.style.width !== w) el.style.width = w;
    }
  }
  private name(el: HTMLElement, id: string): void {
    const { title, note } = this.text.subject(id);
    const want = `${title}\n${note}`;
    if (el.dataset.text === want && el.childElementCount === 2) return;
    el.dataset.text = want;
    const b = document.createElement("b");
    const i = document.createElement("i");
    b.textContent = title;
    i.textContent = note;
    el.replaceChildren(b, i);
  }
  /** The name of the hovered or chosen cell, when the map itself is too small to carry it. */
  private point(labels: Label[]): void {
    const { hover, open, selected, sheets } = this.scene;
    const at = hover ?? (open && selected ? { domain: open, id: selected } : null);
    const c = at && sheets.get(at.domain)?.byId.get(at.id);
    const el = c && this.used.get(`${at.domain}/${at.id}`);
    const told = labels.length > 0 && !!el && el.scrollWidth <= el.clientWidth + 1;
    this.tip.hidden = !c || told;
    if (!c || told) return;
    this.tip.textContent = c.n.title;
    this.tip.lang = this.text.langOf(at.domain);
    const { k } = this.view;
    const x = (c.x - this.view.x) * k;
    const y = (c.y - this.view.y) * k;
    const w = Math.min(this.tip.offsetWidth, this.size.w);
    const h = this.tip.offsetHeight;
    const above = y - h - 6;
    this.tip.style.transform = `translate(${Math.round(Math.max(4, Math.min(x - 4, this.size.w - w - 4)))}px,${Math.round(above > 4 ? above : y + c.h * k + 8)}px)`;
  }
  /** a cell in stage pixels */
  rect(domain: string, id: string): { x: number; y: number; w: number; h: number } | null {
    const c = this.scene.sheets.get(domain)?.byId.get(id);
    if (!c) return null;
    const { x, y, k } = this.view;
    return { x: (c.x - x) * k, y: (c.y - y) * k, w: CELL * k, h: c.h * k };
  }
  dispose(): void {
    this.sleep();
    this.words.replaceChildren();
    this.pool = [];
    this.used.clear();
  }
}
