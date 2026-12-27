import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { useL } from "../kernel/hooks";
import "./ZoomHint.css";

/** once someone has zoomed, nobody needs telling, on any map */
let known = false;
const SHOWN = 2000;

/** What to say to a wheel that finds nothing to move: how to zoom. One quiet line, for two seconds. */
export function useZoomHint() {
  const l = useL();
  const [on, set] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const say = useMemo(
    () => ({
      zoomed: () => (known = true),
      stuck: () => {
        if (known) return;
        set(true);
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => set(false), SHOWN);
      },
    }),
    [],
  );
  const mac = /Mac/.test(navigator.userAgent);
  const hint = (
    <p class="zoom-hint" role="status">
      {on && <span>{mac ? l("按住 ⌘ 滚动，或双指捏合，可以缩放", "Hold ⌘ and scroll, or pinch, to zoom") : l("按住 Ctrl 滚动，或双指捏合，可以缩放", "Hold Ctrl and scroll, or pinch, to zoom")}</span>}
    </p>
  );
  return { ...say, hint };
}
