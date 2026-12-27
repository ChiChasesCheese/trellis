// Names are ordinary text in the page's own font, on a pool of elements that is reused: a frame of travel only moves them.
import type { Label } from "../view/labels";

interface Slot {
  el: HTMLElement;
  name: Text;
  note: HTMLElement;
  key: string;
  sig: string;
}

export function createLabels(root: HTMLElement): (labels: readonly Label[]) => void {
  const used = new Map<string, Slot>();
  const free: Slot[] = [];
  const make = (): Slot => {
    const el = document.createElement("span");
    const name = document.createTextNode("");
    const note = document.createElement("small");
    const text = document.createElement("span");
    text.append(name);
    el.append(text, note);
    root.append(el);
    return { el, name, note, key: "", sig: "" };
  };
  return (labels) => {
    const keep = new Set(labels.map((l) => l.key));
    for (const [key, s] of used)
      if (!keep.has(key)) {
        s.el.hidden = true;
        used.delete(key);
        free.push(s);
      }
    for (const l of labels) {
      let s = used.get(l.key);
      if (!s) {
        s = free.pop() ?? make();
        s.el.hidden = false;
        used.set(l.key, s);
      }
      const px = Math.round(l.px * 2) / 2;
      const sig = `${l.kind}|${l.text}|${l.note ?? ""}|${px}|${l.lines}|${l.strong ? 1 : 0}|${l.pinned ? 1 : 0}|${l.aside ? 1 : 0}|${Math.round(l.w)}|${Math.round(l.h)}`;
      if (s.sig !== sig) {
        s.sig = sig;
        s.el.className = `stacks-label stacks-label--${l.kind}${l.strong ? " is-core" : ""}${l.empty ? " is-empty" : ""}${l.pinned ? " is-pinned" : ""}${l.aside ? " is-aside" : ""}`;
        s.name.data = l.text;
        s.note.textContent = l.note ?? "";
        s.el.style.cssText = `font-size:${px}px;width:${Math.round(l.w)}px;height:${Math.round(l.h)}px;--lines:${l.lines}`;
      }
      s.el.style.opacity = l.alpha === undefined || l.alpha > 0.99 ? "" : l.alpha.toFixed(2);
      s.el.style.transform = `translate(${Math.round(l.x)}px, ${Math.round(l.y)}px)`;
    }
  };
}
