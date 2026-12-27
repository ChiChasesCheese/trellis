// The stage's life: it is made with its canvas, measured when that changes size, asleep behind a card, and told where the
// pointer is.
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { toSheet } from "./camera";
import { listenWheel } from "../../ui/pinch";
import { listen } from "./gestures";
import { blockAt, cellAt } from "./levels";
import type { Scene } from "./paint";
import { Stage, type Words } from "./stage";
import type { Pilot } from "./usePilot";

type Box<T> = { current: T | null };

export function useStage(canvas: Box<HTMLCanvasElement>, words: Box<HTMLElement>, scene: Omit<Scene, "hover">, text: Words, active: boolean, skin: string, onTall: (tall: boolean) => void) {
  const stage = useRef<Stage | null>(null);
  /** bumps when the stage changed size */
  const [sized, setSized] = useState(0);
  useLayoutEffect(() => {
    const s = new Stage(canvas.current!, words.current!, { ...scene, hover: null }, text);
    stage.current = s;
    s.measure();
    const ro = new ResizeObserver(() => {
      if (!s.measure()) return;
      onTall(s.size.w < s.size.h);
      setSized((n) => n + 1);
    });
    ro.observe(canvas.current!);
    setSized((n) => n + 1);
    return () => (ro.disconnect(), s.dispose(), (stage.current = null));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (active) stage.current?.set(scene, text);
  });
  useEffect(() => void (active ? stage.current?.recolour() : stage.current?.sleep()), [active, skin]);
  useEffect(() => {
    // labels measured with a fallback face are measured again
    void document.fonts?.ready.then(() => stage.current?.ask());
  }, []);
  return { stage, sized };
}

/** Wheel, drag, pinch, tap and hover, handed to the pilot and the stage. */
export function usePointer(tree: Box<HTMLElement>, fold: Box<HTMLElement>, stage: Box<Stage>, pilot: Pilot, scene: Pick<Scene, "plate" | "sheets">, hint: { stuck: () => void; zoomed: () => void }): void {
  const live = useRef(scene);
  live.current = scene;
  useEffect(() => {
    const el = tree.current!;
    let last = "";
    let timer = 0;
    const later = () => (clearTimeout(timer), (timer = window.setTimeout(pilot.follow, 170)));
    // the wheel is heard over the opened leaf too, which scrolls by itself when it is longer than its place
    const off = listenWheel(el.parentElement!, {
      pan: (dx, dy, e) => {
        const f = fold.current;
        if (f && e.target instanceof Node && f.contains(e.target) && f.scrollHeight > f.clientHeight) return false;
        if (!pilot.push(-dx, -dy)) hint.stuck();
        later();
        return true;
      },
      zoom: (f, x, y) => (hint.zoomed(), pilot.zoomBy(f, x, y), later()),
    });
    const stop = listen(el, {
      move: pilot.push,
      zoom: pilot.zoomBy,
      rest: pilot.follow,
      tap: (x, y) => (el.focus({ preventScroll: true }), pilot.pick(x, y)),
      hover: (x, y) => {
        const s = stage.current!;
        const { plate, sheets } = live.current;
        const at = toSheet(s.view, x, y);
        const b = blockAt(plate, at.x, at.y);
        const sheet = b && sheets.get(b.id);
        const c = sheet ? cellAt(sheet, at.x, at.y) : null;
        el.style.cursor = c || (b && s.view.k < 6) ? "pointer" : "";
        const key = b && c ? `${b.id}/${c.n.id}` : "";
        if (key === last) return;
        last = key;
        s.set({ hover: b && c ? { domain: b.id, id: c.n.id } : null });
      },
      leave: () => ((last = ""), stage.current?.set({ hover: null })),
    });
    return () => (clearTimeout(timer), off(), stop());
  }, [tree, fold, stage, pilot, hint]);
}
