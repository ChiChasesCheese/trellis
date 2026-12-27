import { useLayoutEffect, useRef } from "preact/hooks";
import type { Picture } from "./layout";
import { resized } from "./useFolds";
import type { Pane } from "./useScroll";
import type { Eye } from "./useView";
import { beginAt, reveal, whole, zoomAt, type Margin, type Rect } from "./view";

/** under this a name is a grey line */
const DIM = 0.55;
/** on a phone the zoom buttons take the foot of the window */
const TOOLS = 56;

/** Brings what is chosen into view, with what hangs from it, and no further. A subject just opened, or one whose stage is another,
 * is set in the middle. `what` names all that asks for it: a wheel or a drag changes none of it. */
export function useSettled(o: { pic: Picture; cur: string; what: string; of: string; pane: Pane; margin: Margin; eye: Eye; active: boolean; note: { current: HTMLElement | null }; clicked: { current: boolean } }): void {
  const went = useRef<{ of: string; what: string; pane: Pane } | null>(null);
  useLayoutEffect(() => {
    const { pic, cur, what, of, pane, margin, eye, active, note, clicked } = o;
    const p = pic.byKey.get(cur);
    if (!active || !p || !pane.h) return;
    const was = went.current?.of === of ? went.current : null;
    const fresh = !was || resized(pane, was.pane);
    if (!fresh && was.what === what) return;
    went.current = { of, what, pane: fresh ? pane : was.pane };
    const soft = clicked.current;
    clicked.current = false;
    if (!fresh && p.depth === 0) return;
    const start = fresh ? (whole(pic, pane, margin) ?? beginAt(p, 1, pane, margin)) : eye.goal();
    const at = (z: number) => ({ x: p.x * z + margin.x, y: p.y * z + margin.y });
    const from = at(start.z);
    const v = start.z < DIM ? zoomAt(start, 1, from.x - start.l, from.y - start.t, margin) : start;
    const name = at(v.z);
    const r: Rect = { x: name.x, y: name.y - 24 * v.z, w: p.w * v.z, h: 28 * v.z };
    const n = note.current;
    if (n) (r.h += n.offsetHeight + 8), (r.x = Math.min(r.x, p.side === 1 ? r.x : r.x + r.w - n.offsetWidth)), (r.w = Math.max(r.w, n.offsetWidth));
    const to = p.depth ? reveal(v, r, pane.w < 700 ? { w: pane.w, h: pane.h - TOOLS } : pane, pane.w < 700 ? 12 : 28) : v;
    if (fresh) eye.look(to);
    else if (to !== start) soft ? eye.fly(to) : eye.look(to);
  });
}
