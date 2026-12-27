// The topic's name is the thing that travels: from its place on the map to the head of the page, and back. Everything else
// gives way with a short fade. The shell owns this, so it works for any pair of parts: a map only says where a name is
// drawn, a reader only says which element is the card.
import { flushSync } from "preact/compat";

/** an element on the page, or a box on a map (a canvas has no elements) */
export type End = Element | DOMRect;
const NAME = "focus";
const WAIT_MS = 200;
let running: { skipTransition(): void } | null = null;

function pin(end: End | null): () => void {
  if (!end) return () => {};
  if (end instanceof Element) {
    const el = end as HTMLElement;
    el.style.setProperty("view-transition-name", NAME);
    return () => el.style.removeProperty("view-transition-name");
  }
  // nothing is drawn here: the map shows its own name, and the page's title grows out of it or shrinks into it
  const { x, y, width, height } = end;
  const ghost = document.createElement("div");
  ghost.className = "ghost";
  Object.assign(ghost.style, { left: `${x}px`, top: `${y}px`, width: `${Math.max(48, width)}px`, height: `${Math.max(20, height)}px` });
  ghost.style.setProperty("view-transition-name", NAME);
  document.body.append(ghost);
  return () => ghost.remove();
}

/** The heading of a card: what the eye follows. A block without one, or one off the screen, is not worth following. */
export function headOf(card: Element | null): End | null {
  const h = card?.matches("h1, h2, h3") ? card : card?.querySelector("h1, h2, h3");
  const box = h?.getBoundingClientRect();
  return h && box && box.height > 0 && box.height < 400 && box.bottom > 0 && box.top < innerHeight ? h : null;
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Runs `update` (a state change) between the two ends. Any key or click skips to the end. `to` may need a moment the
 * first time (the card's text is still being read): the old picture stays for up to 200 ms, then it goes without. */
export function morph(from: End | null, update: () => void, to: () => End | null, still: boolean): void {
  running?.skipTransition();
  const doc = document as Document & { startViewTransition?: (cb: () => void | Promise<void>) => { skipTransition(): void; finished: Promise<void> } };
  if (still || !doc.startViewTransition) return flushSync(update), void to(); // asking also tells the map which card was read last
  let unpin = pin(from);
  let skipped = false;
  const vt = doc.startViewTransition(async () => {
    unpin();
    flushSync(update);
    let end = to();
    for (const t0 = performance.now(); from && !end && !skipped && performance.now() - t0 < WAIT_MS; end = to()) await pause(16);
    unpin = pin(skipped ? null : end);
  });
  const mine = { skipTransition: () => ((skipped = true), vt.skipTransition()) };
  running = mine;
  const done = () => {
    unpin();
    if (running === mine) running = null;
  };
  vt.finished.then(done, done);
}
export const skipMorph = (): void => running?.skipTransition();
