import { useEffect, useRef } from "preact/hooks";
import { useL } from "../kernel/hooks";

export interface Note {
  text: string;
  undo: boolean;
  key: number;
}
/** One line, five seconds, waits while pointed at or focused. The live region is always there, so it is read out. */
export function Toast({ note, onUndo, onDone }: { note: Note | null; onUndo: () => void; onDone: () => void }) {
  const l = useL();
  const hold = useRef(false);
  useEffect(() => {
    if (!note) return;
    let left = 5000;
    const t = setInterval(() => !hold.current && !document.hidden && (left -= 250) <= 0 && onDone(), 250);
    return () => clearInterval(t);
  }, [note?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div class="toast-slot" onPointerEnter={() => (hold.current = true)} onPointerLeave={() => (hold.current = false)} onFocusIn={() => (hold.current = true)} onFocusOut={() => (hold.current = false)}>
      <p role="status" class={note ? "toast" : "sr"}>
        {note?.text}
      </p>
      {note?.undo && <button class="btn" onClick={onUndo}>{l("撤销", "Undo")}</button>}
    </div>
  );
}
