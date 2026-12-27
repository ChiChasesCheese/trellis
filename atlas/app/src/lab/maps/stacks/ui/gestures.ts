// Pointer, wheel and pinch, read into plain wishes. Nothing here goes on after the hand has stopped.
import { wheelOf } from "../../../ui/wheel";
import type { Point } from "../view/camera";

export interface Wishes {
  drag: (from: Point, to: Point) => void;
  /** a plain wheel, in pixels */
  pan: (dx: number, dy: number) => void;
  zoom: (at: Point, factor: number) => void;
  point: (at: Point | null) => void;
  press: (at: Point) => void;
}
const SLOP = { mouse: 4, touch: 9 };

export function listen(el: HTMLElement, w: Wishes): () => void {
  /** with what floats over the table */
  const all = el.parentElement ?? el;
  const down = new Map<number, Point>();
  let start: Point | null = null;
  let moved = false;
  const at = (e: MouseEvent): Point => {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.x, y: e.clientY - r.y };
  };
  const two = () => {
    const [a, b] = [...down.values()];
    return a && b ? { mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, gap: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) } : null;
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    if (!down.size) ((start = at(e)), (moved = false));
    else moved = true;
    down.set(e.pointerId, at(e));
  };
  const onMove = (e: PointerEvent) => {
    const now = at(e);
    const was = down.get(e.pointerId);
    if (!was) return e.pointerType === "touch" ? undefined : w.point(now);
    if (!moved && start && Math.hypot(now.x - start.x, now.y - start.y) < (e.pointerType === "touch" ? SLOP.touch : SLOP.mouse)) return;
    if (!moved) {
      moved = true;
      w.point(null);
      el.classList.add("is-dragging");
    }
    // captured only once it is a drag, so a click still reaches what it was aimed at
    if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
    const before = two();
    down.set(e.pointerId, now);
    const after = two();
    if (before && after) {
      w.drag(before.mid, after.mid);
      w.zoom(after.mid, after.gap / before.gap);
    } else w.drag(was, now);
  };
  const onUp = (e: PointerEvent) => {
    if (!down.delete(e.pointerId) || down.size) return;
    el.classList.remove("is-dragging");
    start = null;
  };
  // not on pointerup: what a press brings up would lie under the finger by the time its click arrives, and be pressed too
  const onClick = (e: MouseEvent) => moved || w.press(at(e));
  const onLeave = () => down.size || w.point(null);
  const onWheel = (e: WheelEvent) => {
    const wheel = wheelOf(e);
    // the list of cards scrolls by itself; a pinch means the table wherever the pointer is
    if (wheel.kind === "pan" && e.target instanceof Element && e.target.closest("ol")) return;
    e.preventDefault();
    w.point(null);
    if (wheel.kind === "pan") w.pan(wheel.dx, wheel.dy);
    else w.zoom(at(e), wheel.factor);
  };
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("click", onClick);
  all.addEventListener("wheel", onWheel, { passive: false });
  return () => {
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerup", onUp);
    el.removeEventListener("pointercancel", onUp);
    el.removeEventListener("pointerleave", onLeave);
    el.removeEventListener("click", onClick);
    all.removeEventListener("wheel", onWheel);
  };
}
