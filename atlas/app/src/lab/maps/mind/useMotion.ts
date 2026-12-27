import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import type { Picture, Placed } from "./layout";

const MS = 190;
const ease = (t: number) => 1 - (1 - t) ** 3;
export type At = (p: Placed) => { x: number; y: number };

/**
 * Titles travel from where they were to where they are; new ones come out of their parent. Positions are on the paper, its
 * margin `pad` included. `shift` is how far the page was scrolled to keep the folded title under the reader's eye, so that title does not seem to move at all.
 */
export function useMotion(pic: Picture, still: boolean, pad: { x: number; y: number }, shift: { current: { x: number; y: number } }): At {
  const [, redraw] = useState(0);
  const last = useRef<{ pic: Picture; at: At } | null>(null);
  const run = useRef<{ from: Map<string, { x: number; y: number }>; t0: number; pic: Picture } | null>(null);
  const frame = useRef(0);
  const prev = last.current;
  if (prev && prev.pic !== pic) {
    const quiet = still || prev.pic.items[0]?.t.title !== pic.items[0]?.t.title;
    const from = new Map<string, { x: number; y: number }>();
    if (!quiet) for (const p of prev.pic.items) from.set(p.t.key, prev.at(p));
    run.current = quiet ? null : { from, t0: performance.now(), pic };
  }
  const now = performance.now();
  const go = run.current;
  const t = go ? Math.min(1, (now - go.t0) / MS) : 1;
  const e = ease(t);
  const at: At = (p) => {
    const to = { x: p.x + pad.x, y: p.y + pad.y };
    if (!go || t >= 1) return to;
    let o: { x: number; y: number } | undefined;
    for (let q: Placed | null = p; q && !o; q = q.parent) o = go.from.get(q.t.key);
    if (!o) return to;
    const [x, y] = [o.x + shift.current.x, o.y + shift.current.y];
    return { x: x + (to.x - x) * e, y: y + (to.y - y) * e };
  };
  last.current = { pic, at };
  useLayoutEffect(() => {
    if (!run.current) return;
    const tick = () => {
      if (run.current && performance.now() - run.current.t0 >= MS) run.current = null;
      redraw((n) => n + 1);
      if (run.current) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [pic]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return at;
}
