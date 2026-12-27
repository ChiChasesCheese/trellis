// The card grows out of its place on the map and falls back into it. The shell owns this, so it works for any pair of parts:
// a map only says where a node is drawn, a card stage only says which element is the card.
import { flushSync } from "preact/compat";

export type End = Element | DOMRect | null;
const NAME = "focus";
let running: { skipTransition(): void } | null = null;

/** Gives an end the shared name: an element carries it itself; a rect gets a stand-in, because a canvas has no elements. */
function pin(end: End): () => void {
  if (!end) return () => {};
  if (end instanceof Element) {
    const el = end as HTMLElement;
    el.style.setProperty("view-transition-name", NAME);
    return () => el.style.removeProperty("view-transition-name");
  }
  const ghost = document.createElement("div");
  ghost.className = "ghost";
  Object.assign(ghost.style, { left: `${end.x}px`, top: `${end.y}px`, width: `${Math.max(8, end.width)}px`, height: `${Math.max(8, end.height)}px` });
  ghost.style.setProperty("view-transition-name", NAME);
  document.body.append(ghost);
  return () => ghost.remove();
}

/** Runs `update` (a state change) between the two ends. Any key or click skips to the end; it never waits. */
export function morph(from: End, update: () => void, to: () => End, still: boolean): void {
  running?.skipTransition();
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { skipTransition(): void; finished: Promise<void> } };
  if (still || !doc.startViewTransition) return flushSync(update), void to(); // asking also tells the map which card was read last
  let unpin = pin(from);
  const vt = doc.startViewTransition(() => {
    unpin();
    flushSync(update);
    unpin = pin(to());
  });
  running = vt;
  const done = () => {
    unpin();
    if (running === vt) running = null;
  };
  vt.finished.then(done, done);
}
export const skipMorph = (): void => running?.skipTransition();
