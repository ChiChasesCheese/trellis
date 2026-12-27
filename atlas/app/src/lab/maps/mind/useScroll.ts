import { useLayoutEffect, useState } from "preact/hooks";
import type { RefObject } from "preact";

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
/** Drag the empty paper with a mouse; touch and wheel scroll by themselves. */
export function useDrag(box: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    let from: { x: number; y: number; l: number; t: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || (e.target as Element).closest("[role=treeitem], button")) return;
      from = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop };
      el.setPointerCapture(e.pointerId);
      el.dataset.held = "";
    };
    const move = (e: PointerEvent) => {
      if (from) el.scrollTo(from.l + from.x - e.clientX, from.t + from.y - e.clientY);
    };
    const up = () => ((from = null), delete el.dataset.held);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [box]);
}
