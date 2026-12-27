import { wheelOf } from "./wheel";

export interface WheelHands {
  /** true: the map has moved itself; false: leave the event to the browser */
  pan: (dx: number, dy: number, e: WheelEvent) => boolean;
  /** by a factor about a point of the element */
  zoom: (factor: number, x: number, y: number) => void;
}
const num = (e: Event, key: "scale" | "clientX" | "clientY"): number | null => {
  const v: unknown = Reflect.get(e, key);
  return typeof v === "number" ? v : null;
};

/** The wheel and the trackpad's pinch. Chrome and Firefox send a pinch as ctrl + wheel, Safari as gesture events of its own; left
 * alone, both would zoom the whole page. */
export function listenWheel(el: HTMLElement, h: WheelHands): () => void {
  let last = 1;
  const at = (x: number, y: number) => {
    const r = el.getBoundingClientRect();
    return [x - r.left, y - r.top] as const;
  };
  const wheel = (e: WheelEvent) => {
    const w = wheelOf(e);
    if (w.kind === "zoom") e.preventDefault(), h.zoom(w.factor, ...at(e.clientX, e.clientY));
    else if (h.pan(w.dx, w.dy, e)) e.preventDefault();
  };
  const start = (e: Event) => (e.preventDefault(), (last = 1));
  const change = (e: Event) => {
    e.preventDefault();
    const scale = num(e, "scale");
    // on a touch screen the fingers are followed one by one
    if (!scale || navigator.maxTouchPoints > 0) return;
    const r = el.getBoundingClientRect();
    h.zoom(scale / last, ...at(num(e, "clientX") ?? r.left + r.width / 2, num(e, "clientY") ?? r.top + r.height / 2));
    last = scale;
  };
  el.addEventListener("wheel", wheel, { passive: false });
  el.addEventListener("gesturestart", start);
  el.addEventListener("gesturechange", change);
  return () => {
    el.removeEventListener("wheel", wheel);
    el.removeEventListener("gesturestart", start);
    el.removeEventListener("gesturechange", change);
  };
}
