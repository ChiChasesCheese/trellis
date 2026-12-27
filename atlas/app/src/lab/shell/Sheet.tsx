import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef } from "preact/hooks";
import { useL } from "../kernel/hooks";
import { Key } from "../ui/Key";
import "./Sheet.css";

/** A panel beside the page, not over it: the page stays usable, Esc closes it. On a phone it rises from the bottom. */
export function Sheet({ title, lang, onClose, children, wide = false }: { title: string; lang?: string; onClose: () => void; children: ComponentChildren; wide?: boolean }) {
  const l = useL();
  const box = useRef<HTMLElement>(null);
  // the keyboard goes where the eye goes, and returns to where it was
  useLayoutEffect(() => {
    const from = document.activeElement as HTMLElement | null;
    const panel = box.current!;
    panel.focus({ preventScroll: true });
    return () => {
      const now = document.activeElement;
      if (now && now !== document.body && !panel.contains(now)) return;
      if (from?.isConnected && from !== document.body) from.focus({ preventScroll: true });
      else document.querySelector<HTMLElement>(".stage:not([inert]) :is(h1, h2)")?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <aside ref={box} tabIndex={-1} class={`sheet${wide ? " sheet--wide" : ""}`} aria-label={title}>
      <header>
        <h2 lang={lang}>{title}</h2>
        <button class="btn" onClick={onClose}>{l("关闭", "Close")}<Key of="escape" /></button>
      </header>
      <div class="sheet-body">{children}</div>
    </aside>
  );
}
