import { useEffect, useRef } from "preact/hooks";

/** On a narrow screen the reading pane is not beside the map: bring it into view when the selection changes. Returns the
 * way to say that the next change is a return to the map, which goes to the top instead. */
export function usePaneScroll(node: string | null, card: string | null): () => void {
  const first = useRef(true);
  const back = useRef(false);
  useEffect(() => {
    const narrowPane = window.innerWidth <= 1100;
    if (first.current) {
      first.current = false;
      // a link straight to a card on a phone: the card, not the tree above it, is what the reader came for
      if (!narrowPane || !card) return;
      // wait until the card is there and the tree above it has stopped growing (the leaf unfolds once its cards load)
      // the reader scrolling or leaving first ends the wait: the page never jumps under their finger
      let tries = 0, last = NaN, still = 0, stop = false, frame = 0;
      const quit = () => (stop = true);
      const events = ["wheel", "touchstart", "keydown"] as const;
      events.forEach((e) => window.addEventListener(e, quit, { passive: true, once: true }));
      const wait = () => {
        if (stop) return;
        const whole = document.querySelector(".pane .ix--whole");
        const top = whole ? whole.getBoundingClientRect().top + window.scrollY : NaN;
        still = whole && Math.abs(top - last) < 1 ? still + 1 : 0;
        last = top;
        if (still >= 5) document.querySelector(".pane")?.scrollIntoView?.({ block: "start" });
        else if (++tries < 180) frame = requestAnimationFrame(wait);
      };
      frame = requestAnimationFrame(wait);
      return () => {
        stop = true;
        cancelAnimationFrame(frame);
        events.forEach((e) => window.removeEventListener(e, quit));
      };
    }
    if (back.current) {
      // "回到地图": the reader asked for the map, not for the pane
      back.current = false;
      window.scrollTo?.({ top: 0 });
      return;
    }
    // no room is added below a short card: the page scrolls as far as it goes and the pane ends at the screen's foot
    if (narrowPane && (node || card)) document.querySelector(".pane")?.scrollIntoView?.({ block: "start" });
  }, [node, card]);
  return () => {
    back.current = true;
  };
}
