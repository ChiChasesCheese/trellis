import type { ComponentChildren } from "preact";
import { useL } from "../kernel/hooks";
import { Key } from "../ui/Key";
import "./Sheet.css";

/** A panel beside the page, not over it: the page stays usable, Esc closes it. On a phone it rises from the bottom. */
export function Sheet({ title, lang, onClose, children, wide = false }: { title: string; lang?: string; onClose: () => void; children: ComponentChildren; wide?: boolean }) {
  const l = useL();
  return (
    <aside class={`sheet${wide ? " sheet--wide" : ""}`} aria-label={title}>
      <header>
        <h2 lang={lang}>{title}</h2>
        <button class="btn" onClick={onClose}>{l("关闭", "Close")}<Key of="escape" /></button>
      </header>
      <div class="sheet-body">{children}</div>
    </aside>
  );
}
