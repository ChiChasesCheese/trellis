import type { RefObject } from "preact";
import { useEffect, useRef } from "preact/hooks";
import { axisOf, follow, landing, type Axis } from "./swipe";

interface Options {
  hasPrev: boolean;
  hasNext: boolean;
  still: boolean;
  onTurn: (dir: 1 | -1) => void;
}

/** Fingers only; the mouse keeps its text selection. Code and tables that scroll sideways keep their own drag. */
export function useSwipe(ref: RefObject<HTMLElement | null>, options: Options) {
  const now = useRef(options);
  now.current = options;
  useEffect(() => {
    const el = ref.current!;
    let from: { x: number; y: number; at: number; id: number } | null = null;
    let axis: Axis = null;
    const ownScroll = (t: EventTarget | null) => {
      const box = t instanceof Element ? t.closest<HTMLElement>("pre, table, .diagram, textarea") : null;
      return !!box && box.scrollWidth > box.clientWidth + 1;
    };
    const rest = (animate: boolean) => {
      el.style.transition = animate && !now.current.still ? "transform 180ms var(--ease)" : "none";
      el.style.transform = "";
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !e.isPrimary || ownScroll(e.target)) return;
      from = { x: e.clientX, y: e.clientY, at: e.timeStamp, id: e.pointerId };
      axis = null;
    };
    const move = (e: PointerEvent) => {
      if (!from || e.pointerId !== from.id) return;
      const dx = e.clientX - from.x;
      axis ??= axisOf(dx, e.clientY - from.y);
      if (axis === "y") return void (from = null);
      if (axis !== "x" || now.current.still) return;
      el.style.transition = "none";
      el.style.transform = `translateX(${follow(dx, now.current.hasPrev, now.current.hasNext)}px)`;
    };
    const up = (e: PointerEvent) => {
      if (!from || e.pointerId !== from.id) return;
      const dir = axis === "x" ? landing(e.clientX - from.x, e.timeStamp - from.at, el.clientWidth) : 0;
      from = null;
      const goes = dir === 1 ? now.current.hasNext : dir === -1 && now.current.hasPrev;
      rest(!goes);
      if (goes && dir) now.current.onTurn(dir);
    };
    const cancel = () => ((from = null), rest(true));
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", cancel);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", cancel);
    };
  }, [ref]);
}
