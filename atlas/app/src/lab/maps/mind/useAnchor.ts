// Folding keeps the folded title where it is on the screen: the page scrolls by what the title moved, and no further than it takes
// to bring in what has just unfolded.
import { useLayoutEffect, useRef } from "preact/hooks";
import type { Picture } from "./layout";
import { useMotion } from "./useMotion";
import type { Pane } from "./useScroll";
import type { Eye } from "./useView";
import type { Margin, View } from "./view";

/** kept free at the window's edges; a phone has little to spare */
const edgeOf = (w: number) => (w < 700 ? 12 : 40);
/** a title's words stand this high above its line */
const WORDS = 24;

/** How far to scroll, along one axis, so that children (from, to) come into the window while their parent (a, b) stays in it. */
export function giveWay(from: number, to: number, a: number, b: number, room: number, edge = 40): number {
  if (to - from > room - edge * 2) return 0;
  if (to > room - edge) return Math.max(0, Math.min(to - room + edge, a - edge));
  if (from < edge) return Math.min(0, Math.max(from - edge, b - room + edge));
  return 0;
}

/** The view after a fold: the title `key` stays where it was in the window, or gives way to its new children. */
export function anchored(was: Picture, is: Picture, key: string, v: View, pane: { w: number; h: number }, m: Margin): View {
  const [a, b] = [was.byKey.get(key), is.byKey.get(key)];
  if (!a || !b) return v;
  let l = v.l + (b.x - a.x) * v.z;
  let t = v.t + (b.y - a.y) * v.z;
  const kids = b.open && !a.open ? is.items.filter((p) => p.parent === b) : [];
  if (kids.length) {
    const x = (n: number) => n * v.z + m.x - l;
    const y = (n: number) => n * v.z + m.y - t;
    const [dx, dy] = [
      giveWay(x(Math.min(...kids.map((p) => p.x))), x(Math.max(...kids.map((p) => p.x + p.w))), x(b.x), x(b.x + b.w), pane.w, edgeOf(pane.w)),
      giveWay(y(Math.min(...kids.map((p) => p.y)) - WORDS), y(Math.max(...kids.map((p) => p.y))), y(b.y - WORDS), y(b.y), pane.h, edgeOf(pane.w)),
    ];
    l += dx;
    t += dy;
  }
  const inside = (n: number, all: number, room: number) => Math.min(Math.max(0, n), Math.max(0, all - room));
  return { z: v.z, l: inside(l, is.w * v.z + m.x * 2, pane.w), t: inside(t, is.h * v.z + m.y * 2, pane.h) };
}

export function useAnchor(pic: Picture, cur: string, pane: Pane, margin: Margin, z: number, eye: Eye, still: boolean) {
  /** the title to keep, when it is not the one the keys are at */
  const hold = useRef<string | null>(null);
  const shift = useRef({ x: 0, y: 0 });
  const to = useRef<View | null>(null);
  const drawn = useRef<Picture | null>(null);
  if (drawn.current !== pic) {
    to.current = null;
    if (drawn.current) {
      const v = { z, l: pane.left, t: pane.top };
      const w = anchored(drawn.current, pic, hold.current ?? cur, v, pane, margin);
      to.current = w;
      shift.current = { x: (w.l - v.l) / z, y: (w.t - v.t) / z };
    }
    hold.current = null;
  }
  const at = useMotion(pic, still, shift);
  useLayoutEffect(() => {
    if (to.current && drawn.current?.items[0]?.t.title === pic.items[0]?.t.title) eye.look(to.current);
    drawn.current = pic;
  }, [pic]); // eslint-disable-line react-hooks/exhaustive-deps
  return { at, hold };
}
