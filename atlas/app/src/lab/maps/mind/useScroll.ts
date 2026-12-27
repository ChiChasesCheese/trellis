import { useLayoutEffect, useRef, useState } from "preact/hooks";
import type { RefObject } from "preact";
import { listenWheel } from "../../ui/pinch";
import type { Eye } from "./useView";
import { clampZ, zoomAt, type Margin } from "./view";

export interface Pane {
  top: number;
  left: number;
  w: number;
  h: number;
}
/** The window onto the paper. It is laid over a frame that has no content of its own, by inline style: the paper takes its margins
 * from the window's height, so the window must never take its height from the paper, not even before the stylesheet is in. */
export const FRAME = { position: "relative", minWidth: 0, minHeight: 0, overflow: "hidden", contain: "size" } as const;
export const WINDOW = { position: "absolute", inset: 0, overflow: "auto" } as const;

/** What part of the map the window shows; updated once a frame while scrolling. */
export function usePane(box: RefObject<HTMLElement | null>): [Pane, () => void] {
  const [pane, set] = useState<Pane>({ top: 0, left: 0, w: 0, h: 0 });
  const read = () => {
    const el = box.current;
    if (el) set((p) => (p.top === el.scrollTop && p.left === el.scrollLeft && p.w === el.clientWidth && p.h === el.clientHeight ? p : { top: el.scrollTop, left: el.scrollLeft, w: el.clientWidth, h: el.clientHeight }));
  };
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    let frame = 0;
    const on = () => (frame ||= requestAnimationFrame(() => ((frame = 0), read())));
    read();
    el.addEventListener("scroll", on, { passive: true });
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(on) : null;
    ro?.observe(el);
    return () => (cancelAnimationFrame(frame), el.removeEventListener("scroll", on), ro?.disconnect());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return [pane, read];
}

/** The hands. Wheel, two fingers and a thumb scroll natively; a pinch, or the wheel with ⌘ or ctrl, zooms about its point; a mouse
 * drags the empty paper. Whatever they do ends when they stop. */
export function useHands(box: RefObject<HTMLElement | null>, eye: Eye, margin: Margin): void {
  const m = useRef(margin);
  m.current = margin;
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const zoom = (by: number, x: number, y: number) => {
      eye.stop();
      const v = eye.now();
      eye.look(zoomAt(v, clampZ(v.z * by), x, y, m.current));
    };
    const off = listenWheel(el, { pan: () => (eye.stop(), false), zoom });

    let pair: { x: number; y: number; d: number } | null = null;
    const fingers = (e: TouchEvent) => {
      const [a, b] = [e.touches[0], e.touches[1]];
      if (!a || !b) return null;
      const r = el.getBoundingClientRect();
      return { x: (a.clientX + b.clientX) / 2 - r.left, y: (a.clientY + b.clientY) / 2 - r.top, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1 };
    };
    const touch = (e: TouchEvent) => (eye.stop(), (pair = fingers(e)));
    const spread = (e: TouchEvent) => {
      const is = fingers(e);
      if (!is || !pair) return;
      if (e.cancelable) e.preventDefault();
      const v = eye.now();
      eye.look(zoomAt({ ...v, l: v.l + pair.x - is.x, t: v.t + pair.y - is.y }, clampZ((v.z * is.d) / pair.d), is.x, is.y, m.current));
      pair = is;
    };

    let from: { x: number; y: number; l: number; t: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || (e.target instanceof Element && e.target.closest("[role=treeitem], .mind-note"))) return;
      eye.stop();
      from = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop };
      el.setPointerCapture(e.pointerId);
      el.dataset.held = "";
    };
    const move = (e: PointerEvent) => {
      if (from) el.scrollTo(from.l + from.x - e.clientX, from.t + from.y - e.clientY);
    };
    const up = () => ((from = null), delete el.dataset.held);
    el.addEventListener("touchstart", touch, { passive: true });
    el.addEventListener("touchend", touch, { passive: true });
    el.addEventListener("touchmove", spread, { passive: false });
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      off();
      el.removeEventListener("touchstart", touch);
      el.removeEventListener("touchend", touch);
      el.removeEventListener("touchmove", spread);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [box, eye]);
}
