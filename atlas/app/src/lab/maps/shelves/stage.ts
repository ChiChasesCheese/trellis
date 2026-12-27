// The live picture: a canvas for marks, a pool of elements for words, and the view they share. It draws when something
// changed and at no other time.
import type { TNode } from "../../../tree";
import { easeOut, between, type Size, type View } from "./camera";
import { headTop, placeLabels, TWO_LINES, type Label, type StopAt } from "./labels";
import { paint, type Scene } from "./paint";
import { pitchOf } from "./flow";
import { CELL } from "./plate";
import { textRect } from "../../ui/textRect";
import { readSkin, type Skin } from "./skin";

export interface Words {
  /** what a place is: its name, then a line or two about it */
  about: (domain: string, id: string | null) => string[];
  /** the two lines of a subject: its name and what the lens says of it */
  subject: (id: string) => { title: string; note: string; lang: string };
  /** a word beside a name, for the lenses that need one */
  note: (n: TNode) => string;
  langOf: (domain: string) => string;
  stops: readonly StopAt[];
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
    const labels = placeLabels(this.scene.plate, this.scene.sheets, this.view, this.size, this.text.note, this.text.stops);
    this.write(labels);
    this.point();
    this.onView(this.view);
  }
  private write(labels: Label[]): void {
    // letters are sharp only on whole device pixels; in flight they glide
    const { dpr } = this;
    const snap = this.flight ? (n: number) => +n.toFixed(2) : (n: number) => Math.round(n * dpr) / dpr;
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
      }
      if (l.kind === "subject") this.title(el, l.domain);
      else if (el.textContent !== l.text) el.textContent = l.text;
      const cls = l.stop ? `shelves-w stop-no is-${l.stop}` : `shelves-w is-${l.kind === "on" ? "goes-on" : l.kind} s${l.size}${l.kind === "subject" && this.view.k < TWO_LINES ? " is-brief" : ""}${this.scene.open && this.scene.open !== l.domain ? " is-off" : ""}${l.key === this.scene.selected ? " is-on" : ""}${l.lines === 2 ? " is-two" : ""}`;
      if (el.className !== cls) el.className = cls;
      el.style.transform = `translate(${snap(l.x)}px,${snap(l.y)}px)`;
      const w = `${Math.floor(l.w)}px`;
      if (el.style.width !== w) el.style.width = w;
    }
  }
  private title(el: HTMLElement, id: string): void {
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
  /** What the place under the pointer or the keyboard is, at every level: its name, where it belongs, how much is studied. */
  private point(): void {
    const { hover, open, selected, cursor, opened, plate } = this.scene;
    const chosen = open && selected ? { domain: open, id: selected } : cursor && this.view.k < TWO_LINES ? { domain: cursor, id: null } : null;
    const at = hover && !(opened && hover.id === selected) ? hover : opened ? null : chosen;
    const { x, k } = this.view;
    const b = at && plate.byId.get(at.domain);
    const r = !at || !b ? null : at.id ? this.rect(at.domain, at.id) : { x: (b.x - x) * k, y: headTop(b, this.view), w: 0, h: 24 };
    this.tip.hidden = !r;
    if (!at || !r) return;
    const said = this.text.about(at.domain, at.id);
    const want = said.join("\n");
    if (this.tip.dataset.text !== want) {
      this.tip.dataset.text = want;
      this.tip.lang = this.text.langOf(at.domain);
      this.tip.replaceChildren(...said.map((t, i) => Object.assign(document.createElement(i ? "i" : "b"), { textContent: t })));
    }
    const w = Math.min(this.tip.offsetWidth, this.size.w);
    const h = this.tip.offsetHeight;
    const above = r.y - h - 6;
    this.tip.style.transform = `translate(${Math.round(Math.max(4, Math.min(r.x - 4, this.size.w - w - 4)))}px,${Math.round(above > 4 ? above : r.y + r.h + 8)}px)`;
  }
  /** the words of a place as they stand on the screen now */
  name(domain: string, id: string): DOMRect | null {
    const el = this.used.get(`${domain}/${id}`);
    return textRect(el?.querySelector("b") ?? el);
  }
  /** a cell in stage pixels */
  rect(domain: string, id: string): { x: number; y: number; w: number; h: number } | null {
    const c = this.scene.sheets.get(domain)?.byId.get(id);
    if (!c) return null;
    const { x, y, k } = this.view;
    return { x: (c.x - x) * k, y: (c.y - y) * k, w: CELL * k, h: c.h * k };
  }
  /** one card's mark in stage pixels */
  mark(domain: string, id: string, i: number): { x: number; y: number; w: number; h: number } | null {
    const c = this.scene.sheets.get(domain)?.byId.get(id);
    const r = this.rect(domain, id);
    if (!c || !r || i < 0 || i >= c.cards) return null;
    const w = pitchOf(c.cards) * this.view.k;
    const h = Math.max(4, this.view.k * 0.3);
    return { x: r.x + i * w, y: r.y + r.h - h, w, h };
  }
  dispose(): void {
    this.sleep();
    this.words.replaceChildren();
    this.pool = [];
    this.used.clear();
  }
}
