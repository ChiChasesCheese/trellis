import { useEffect, useRef, useState } from "preact/hooks";
import { nameOf, resolve, type Command, type Commands } from "../kernel/commands";
import type { Place } from "../kernel/place";
import { skipMorph } from "./transition";

/** a tick or a choice is not typing: only the keys that work it are its own */
const CHOICE = "input:is([type=radio], [type=checkbox])";
const TYPING = "input:not([type=radio], [type=checkbox]), textarea, select, [contenteditable]:not([contenteditable=false])";
/** keys a focused control uses itself */
const NATIVE = new Set(["space", "enter"]);
const SEQUENCE_MS = 1500;

/** One listener for the page. Returns the sequence being typed ("g"), so the shell can show what may follow. */
export function useKeys(commands: Commands, place: Place, chars: boolean, blocked: () => boolean): Command[] | null {
  const [next, setNext] = useState<Command[] | null>(null);
  const live = useRef({ place, chars, blocked });
  live.current = { place, chars, blocked };
  useEffect(() => {
    let pending: string | null = null;
    let timer = 0;
    const clear = () => ((pending = null), clearTimeout(timer), setNext(null));
    const on = (e: KeyboardEvent) => {
      const combo = nameOf(e);
      if (!combo || e.defaultPrevented || /^(shift|control|meta|alt|capslock)$/.test(combo.replace(/^(mod\+)?(shift\+)?/, ""))) return;
      const { place, chars, blocked } = live.current;
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest(TYPING) && !combo.startsWith("mod+k")) return;
      if (/^(space|arrow\w+)$/.test(combo) && el?.matches(CHOICE)) return;
      if (blocked() && !combo.startsWith("mod+k")) return;
      if (NATIVE.has(combo) && el?.closest("button, a, summary, [role=button], [role=treeitem]")) return;
      if (/^(shift\+)?arrow(left|right)$/.test(combo) && el?.closest("pre, table, .diagram")) return;
      const out = resolve(commands.all(), combo, place, pending, chars);
      const waited = pending;
      clear();
      if (!out) return waited ? e.preventDefault() : undefined;
      if ("pending" in out) {
        e.preventDefault();
        pending = out.pending;
        timer = window.setTimeout(clear, SEQUENCE_MS);
        setNext(out.next);
        return;
      }
      skipMorph();
      if (out.hit.run() !== false) e.preventDefault();
    };
    addEventListener("keydown", on);
    return () => (clearTimeout(timer), removeEventListener("keydown", on));
  }, [commands]);
  return next;
}
