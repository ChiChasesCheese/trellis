// Fingers and mouse, turned into three things: move by, zoom at a point, and a tap. The map decides what they mean.
export interface Hands {
  move: (dx: number, dy: number) => void;
  zoom: (factor: number, x: number, y: number) => void;
  tap: (x: number, y: number) => void;
  hover: (x: number, y: number) => void;
  leave: () => void;
  /** the hands are off */
  rest: () => void;
}
const SLOP = 5;

export function listen(el: HTMLElement, h: Hands): () => void {
  const down = new Map<number, { x: number; y: number }>();
  let start: { x: number; y: number } | null = null;
  let moved = false;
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
    if (down.size === 1) (start = p), (moved = false);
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
    h.move(b.x - a.x, b.y - a.y);
    h.zoom(b.d / a.d, b.x, b.y);
  };
  const onUp = (e: PointerEvent) => {
    if (!down.delete(e.pointerId)) return;
    if (down.size) return;
    delete el.dataset.held;
    const p = at(e);
    if (moved) h.rest();
    else if (e.type === "pointerup") h.tap(p.x, p.y);
  };
  const onLeave = () => h.leave();
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
  el.addEventListener("pointerleave", onLeave);
  return () => {
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerup", onUp);
    el.removeEventListener("pointercancel", onUp);
    el.removeEventListener("pointerleave", onLeave);
  };
}
