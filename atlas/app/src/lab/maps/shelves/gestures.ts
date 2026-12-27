// Fingers, mouse and wheel, turned into three things: move by, zoom at a point, and a tap. The map decides what they mean.
export interface Hands {
  move: (dx: number, dy: number) => void;
  zoom: (factor: number, x: number, y: number) => void;
  tap: (x: number, y: number) => void;
  hover: (x: number, y: number) => void;
  leave: () => void;
  /** the hands are off (or the wheel has been still a moment) */
  rest: (zoomed: boolean, x: number, y: number) => void;
}
const SLOP = 5;
const REST_MS = 170;

export function listen(el: HTMLElement, h: Hands): () => void {
  const down = new Map<number, { x: number; y: number }>();
  let start: { x: number; y: number } | null = null;
  let moved = false;
  let zoomed = false;
  let timer = 0;
  const at = (e: { clientX: number; clientY: number }) => {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const pair = () => {
    const [a, b] = [...down.values()];
    return a && b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 } : null;
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const p = at(e);
    down.set(e.pointerId, p);
    if (down.size === 1) (start = p), (moved = zoomed = false);
    else moved = true;
  };
  const onMove = (e: PointerEvent) => {
    const p = at(e);
    const was = down.get(e.pointerId);
    if (!was) return void (e.pointerType === "mouse" && h.hover(p.x, p.y));
    if (down.size === 1) {
      if (!moved && start && Math.hypot(p.x - start.x, p.y - start.y) < SLOP) return;
      if (!moved) el.setPointerCapture(e.pointerId);
      moved = true;
      el.dataset.held = "";
      h.move(p.x - was.x, p.y - was.y);
      return void down.set(e.pointerId, p);
    }
    const a = pair();
    down.set(e.pointerId, p);
    const b = pair();
    if (!a || !b) return;
    zoomed = true;
    h.move(b.x - a.x, b.y - a.y);
    h.zoom(b.d / a.d, b.x, b.y);
  };
  const onUp = (e: PointerEvent) => {
    if (!down.delete(e.pointerId)) return;
    if (down.size) return;
    delete el.dataset.held;
    const p = at(e);
    if (moved) h.rest(zoomed, p.x, p.y);
    else if (e.type === "pointerup") h.tap(p.x, p.y);
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
    const p = at(e);
    const sideways = e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5;
    if (sideways && !e.ctrlKey) h.move(-(e.deltaX || e.deltaY) * unit, 0);
    else h.zoom(Math.exp(Math.max(-0.5, Math.min(0.5, -e.deltaY * unit * (e.ctrlKey ? 0.011 : 0.0024)))), p.x, p.y);
    clearTimeout(timer);
    timer = window.setTimeout(() => h.rest(!sideways, p.x, p.y), REST_MS);
  };
  const onLeave = () => h.leave();
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("wheel", onWheel, { passive: false });
  return () => {
    clearTimeout(timer);
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerup", onUp);
    el.removeEventListener("pointercancel", onUp);
    el.removeEventListener("pointerleave", onLeave);
    el.removeEventListener("wheel", onWheel);
  };
}
