import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import type { RefObject } from "preact";
import { mix, type Margin, type View } from "./view";

const MS = 240;
export interface Eye {
  /** how it is seen now, or will be in a moment: the next step starts from there */
  now: () => View;
  goal: () => View;
  look: (v: View) => void;
  fly: (v: View) => void;
  /** the hand takes over where the picture is */
  stop: () => void;
}

/** The scale is drawn, the rest is native scrolling. A new scale needs the paper in its new size before the window can scroll to its
 * place on it, so both land together, before anything is painted. */
export function useView(box: RefObject<HTMLElement | null>, margin: Margin, still: boolean, read: () => void): [number, Eye] {
  const [z, setZ] = useState(1);
  const live = useRef({ z, margin, still, read });
  live.current = { z, margin, still, read };
  const asked = useRef<View | null>(null);
  /** the browser rounds what it scrolls to; many small steps would drift */
  const exact = useRef<View | null>(null);
  const flight = useRef<{ frame: number; to: View } | null>(null);
  const eye = useMemo(() => {
    const near = (a: number, b: number) => Math.abs(a - b) < 1;
    const now = (): View => {
      const el = box.current;
      if (asked.current || !el) return asked.current ?? { z: 1, l: 0, t: 0 };
      const e = exact.current;
      return { z: live.current.z, l: e && near(e.l, el.scrollLeft) ? e.l : el.scrollLeft, t: e && near(e.t, el.scrollTop) ? e.t : el.scrollTop };
    };
    const land = () => {
      const v = asked.current;
      if (!v || v.z !== live.current.z) return;
      asked.current = null;
      exact.current = v;
      box.current?.scrollTo(v.l, v.t);
      live.current.read();
    };
    const put = (v: View) => {
      asked.current = v;
      setZ(v.z);
      land();
    };
    const stop = () => {
      if (flight.current) cancelAnimationFrame(flight.current.frame);
      flight.current = null;
    };
    const eye: Eye & { land: () => void } = {
      land,
      now,
      goal: () => flight.current?.to ?? now(),
      stop,
      look: (v) => (stop(), put(v)),
      fly: (to) => {
        stop();
        const from = now();
        if (live.current.still) return put(to);
        const t0 = performance.now();
        const tick = (at: number) => {
          const t = Math.min(1, Math.max(0, (at - t0) / MS));
          flight.current = t < 1 ? { frame: requestAnimationFrame(tick), to } : null;
          put(mix(from, to, 1 - (1 - t) ** 3, live.current.margin));
        };
        flight.current = { frame: requestAnimationFrame(tick), to };
      },
    };
    return eye;
  }, [box]);
  useLayoutEffect(eye.land, [z]);
  useEffect(() => eye.stop, [eye]);
  return [z, eye];
}
