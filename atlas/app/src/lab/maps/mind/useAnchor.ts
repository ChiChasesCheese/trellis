// Folding keeps the folded title where it is on the screen: the page scrolls by what the title moved, and what the page
// cannot scroll the title travels.
import { useLayoutEffect, useRef } from "preact/hooks";
import type { Picture } from "./layout";
import { useMotion } from "./useMotion";
import type { Pane } from "./useScroll";

type At = { x: number; y: number };
const EDGE = 48;

export function useAnchor(box: { current: HTMLElement | null }, pic: Picture, cur: string, pane: Pane, pad: At, still: boolean, readPane: () => void) {
  /** the title to keep, when it is not the one the keys are at */
  const hold = useRef<string | null>(null);
  const shift = useRef<At>({ x: 0, y: 0 });
  const drawn = useRef<{ pic: Picture; pad: At } | null>(null);
  if (drawn.current?.pic !== pic) {
    const old = drawn.current;
    const was = old?.pic.byKey.get(hold.current ?? cur);
    const is = pic.byKey.get(hold.current ?? cur);
    shift.current = { x: 0, y: 0 };
    if (old && was && is) {
      const go = (from: number, by: number, all: number, view: number) => Math.min(Math.max(0, from + by), Math.max(0, all - view)) - from;
      // what has just unfolded is brought in from the side, as far as its parent's name can give way
      const kids = is.open && !was.open ? pic.items.filter((p) => p.parent === is) : [];
      const from = pane.left + is.x + pad.x - was.x - old.pad.x;
      const over = is.side === 1 ? Math.max(0, ...kids.map((p) => p.x + p.w + pad.x + EDGE - from - pane.w)) : Math.min(0, ...kids.map((p) => p.x + pad.x - EDGE - from));
      const room = is.side === 1 ? Math.max(0, is.x + pad.x - EDGE - from) : Math.min(0, is.x + is.w + pad.x + EDGE - from - pane.w);
      const side = is.side === 1 ? Math.min(over, room) : Math.max(over, room);
      shift.current.x = go(pane.left, from + side - pane.left, pic.w + pad.x * 2, pane.w);
      shift.current.y = go(pane.top, is.y + pad.y - was.y - old.pad.y, pic.h + pad.y * 2, pane.h);
    }
    hold.current = null;
  }
  const at = useMotion(pic, still, pad, shift);
  useLayoutEffect(() => {
    if (drawn.current && box.current && (shift.current.x || shift.current.y)) {
      box.current.scrollTop += shift.current.y;
      box.current.scrollLeft += shift.current.x;
      readPane();
    }
    drawn.current = { pic, pad };
  }, [pic]); // eslint-disable-line react-hooks/exhaustive-deps
  return { at, hold };
}
