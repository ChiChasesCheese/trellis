/** Where an element's words are, without the room it keeps for longer ones; null when it is not drawn. */
export function textRect(el: Element | null | undefined): DOMRect | null {
  if (!el) return null;
  const box = el.getBoundingClientRect();
  if (!box.width || !box.height) return null;
  const range = document.createRange();
  range.selectNodeContents(el);
  const r = range.getBoundingClientRect?.();
  if (!r?.width) return box;
  // what an ellipsis hides is still measured
  const x = Math.max(box.left, r.left);
  return new DOMRect(x, box.top, Math.min(box.right, r.right) - x, box.height);
}
