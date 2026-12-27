/** Draws the way from one end of the contract to the other: the rect the map gave, moving onto the card (or back). */
export function carry(stage: HTMLElement, from: DOMRect, to: DOMRect): void {
  const box = stage.getBoundingClientRect();
  const seen = Math.min(to.height, box.bottom - to.top); // a chapter is far taller than its window
  const el = document.createElement("i");
  el.className = "making-carry";
  Object.assign(el.style, { width: `${to.width}px`, height: `${seen}px` });
  stage.append(el);
  const at = (r: DOMRect, h: number) => `translate(${r.x - box.x}px, ${r.y - box.y}px) scale(${r.width / to.width}, ${h / seen})`;
  const done = () => el.remove();
  el.animate(
    [
      { transform: at(from, Math.min(from.height, box.bottom - from.top)), opacity: 1 },
      { transform: at(to, seen), opacity: 0 },
    ],
    { duration: 260, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
  ).finished.then(done, done);
}
