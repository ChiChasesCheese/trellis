import { useEffect, useState } from "preact/hooks";
import { useL } from "../../../kernel/hooks";

const SHOWN_MS = 2000;
const key = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";

/** One quiet line for a wheel that has nothing to move. `asked` counts the times. */
export function Hint({ asked }: { asked: number }) {
  const l = useL();
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!asked) return;
    setOn(true);
    const t = setTimeout(() => setOn(false), SHOWN_MS);
    return () => clearTimeout(t);
  }, [asked]);
  return (
    <p class="stacks-hint" role="status">
      {on && <span>{l(`按住 ${key} 滚动，或双指捏合，可以缩放`, `Hold ${key} and scroll, or pinch, to zoom`)}</span>}
    </p>
  );
}
