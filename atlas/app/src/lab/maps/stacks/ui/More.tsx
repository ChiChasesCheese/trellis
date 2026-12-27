import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { useL } from "../../../kernel/hooks";
import type { Engine } from "../engine";
import type { Beyond, Side } from "../view/beyond";

const SIDES: readonly { side: Side; dx: number; dy: number; d: string }[] = [
  { side: "left", dx: -1, dy: 0, d: "M10 3L5 8l5 5" },
  { side: "right", dx: 1, dy: 0, d: "M6 3l5 5-5 5" },
  { side: "up", dx: 0, dy: -1, d: "M3 10l5-5 5 5" },
  { side: "down", dx: 0, dy: 1, d: "M3 6l5 5 5-5" },
];
const STEP = 0.8;

/** At each edge past which the open subject goes on: how many of its parts lie there, and a step that way. The list of
 * places has them all for a screen reader, and the arrow keys walk there, so this is for the pointer only. */
export function More({ engine }: { engine: Engine }) {
  const l = useL();
  const box = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState<Beyond | null>(null);
  useEffect(() => {
    engine.onRest = (b) => setMore((had) => (JSON.stringify(had) === JSON.stringify(b) ? had : b));
    return () => (engine.onRest = null);
  }, [engine]);
  useLayoutEffect(() => {
    const at = [...(box.current?.children ?? [])].filter((e) => e instanceof HTMLElement);
    engine.setTaken("more", at.map((e) => ({ x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight })));
  }, [engine, more, l]);
  return (
    <div ref={box} aria-hidden="true">
      {more &&
        SIDES.filter(({ side }) => more[side] > 0).map(({ side, dx, dy, d }) => (
          <button key={side} class={`stacks-more stacks-more--${side}`} tabIndex={-1} onClick={() => engine.drive.nudge(1, dx * STEP, dy * STEP)}>
            <span>{l(`还有 ${more[side]} 组`, `${more[side]} more`)}</span>
            <svg viewBox="0 0 16 16" width="14" height="14"><path d={d} /></svg>
          </button>
        ))}
    </div>
  );
}
