// Pointer, wheel and pinch, read into four plain wishes: drag, zoom, point, press.
import type { Point } from "../view/camera";

export interface Wishes {
  drag: (from: Point, to: Point) => void;
  zoom: (at: Point, factor: number) => void;
  point: (at: Point | null) => void;
  press: (at: Point, touch: boolean) => void;
}
const SLOP = { mouse: 4, touch: 9 };

export function listen(el: HTMLElement, w: Wishes): () => void {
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
    if (!moved && e.type === "pointerup") w.press(at(e), e.pointerType === "touch");
    start = null;
  };
  const onLeave = () => down.size || w.point(null);
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const px = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 400 : 1;
    const p = at(e);
    // sideways wheels and shift pan; a pinch on a trackpad arrives as ctrl + wheel with small steps
    if (!e.ctrlKey && (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY))) return w.drag(p, { x: p.x - (e.deltaX || e.deltaY) * px, y: p.y });
    w.zoom(p, Math.exp(Math.max(-120, Math.min(120, e.deltaY * px)) * (e.ctrlKey ? -0.01 : -0.0022)));
  };
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("wheel", onWheel, { passive: false });
  return () => {
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerup", onUp);
    el.removeEventListener("pointercancel", onUp);
    el.removeEventListener("pointerleave", onLeave);
    el.removeEventListener("wheel", onWheel);
  };
}
