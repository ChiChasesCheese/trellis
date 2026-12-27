import { useCallback, useLayoutEffect, useRef } from "preact/hooks";
import { fits } from "./firstOpen";
import type { Picture } from "./layout";
import { resized } from "./useFolds";
import type { Pane } from "./useScroll";

/** Brings the chosen title into view, never animated: a held key must not wait. A subject just opened, or one whose stage is
 * another, is set in the middle; what is returned asks for that again. */
export function useSettled(box: { current: HTMLElement | null }, pic: Picture, cur: string, pane: Pane, pad: { x: number; y: number }, of: string, active: boolean, slim: boolean, readPane: () => void): () => void {
  const went = useRef<{ of: string; cur: string; pane: Pane } | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    const p = pic.byKey.get(cur);
    if (!active || !el || !p || !pane.h) return;
    const was = went.current?.of === of ? went.current : null;
    if (was && was.cur === cur && was.pane.h === pane.h && was.pane.w === pane.w) return;
    went.current = { of, cur, pane };
    const x = p.x + pad.x;
    const y = p.y + pad.y;
    const fresh = !was || resized(pane, was.pane);
    if (fresh && fits(pic, pane)) el.scrollTo(0, pad.y + pic.h / 2 - el.clientHeight / 2);
    else if (fresh) el.scrollTo(Math.max(0, x + p.w / 2 - el.clientWidth / 2), y - el.clientHeight / 2);
    else {
      const edge = 72;
      if (y < el.scrollTop + edge) el.scrollTop = y - edge;
      else if (y > el.scrollTop + el.clientHeight - edge) el.scrollTop = y - el.clientHeight + edge;
      const side = slim ? 44 : 90;
      if (x - side < el.scrollLeft) el.scrollLeft = x - side;
      else if (x + p.w + side > el.scrollLeft + el.clientWidth) el.scrollLeft = Math.min(x - 44, x + p.w + side - el.clientWidth);
    }
    readPane();
  });
  return useCallback(() => void (went.current = null), []);
}
