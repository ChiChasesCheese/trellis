import type { RefObject } from "preact";
import { useCallback, useEffect, useLayoutEffect, useRef } from "preact/hooks";
import { cardAt, endsSeen, readShare, type Span } from "./reading";
import { scrollerOf } from "../../ui/scroller";

/** room above a card that was jumped to: the band of progress, and a little air above the rule the card starts with */
export const INSET = 58;
const NATIVE_ANCHOR = typeof CSS !== "undefined" && !!CSS.supports?.("overflow-anchor", "auto");
const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);

interface Options {
  root: RefObject<HTMLElement | null>;
  first: string;
  current: string;
  onCurrent: (id: string) => void;
  /** every frame of scrolling, in card order: how far each card has been read, and whether its end has been on screen */
  onShare: (shares: number[], ended: boolean[]) => void;
}

/**
 * Two masters, one position. The URL moves the page (a key, a segment, a link); the page moves the URL (scrolling). Whoever moved last
 * holds it: a jump *pins* its card, and until the reader scrolls by hand the page keeps that card in place, however much
 * the diagrams above it grow, and reports nothing. After that the page reports, and what it reported never moves it.
 */
export function useReading({ root, first, current, onCurrent, onShare }: Options) {
  const said = useRef(first); // the last position both sides agree on; a fresh leaf opens at its opening, not at card 1
  const titled = useRef(current === first); // the reader is on the title, before the first card
  const pin = useRef<string | null>(null);
  const held = useRef<{ id: string; y: number } | null>(null);
  const calls = useRef({ onCurrent, onShare });
  calls.current = { onCurrent, onShare };

  const sections = useCallback(() => [...(root.current?.querySelectorAll<HTMLElement>("[data-card]") ?? [])], [root]);
  const yOf = useCallback(
    (id: string) => {
      const el = sections().find((s) => s.dataset.card === id);
      return el && el.getBoundingClientRect().top - scrollerOf(root.current!).getBoundingClientRect().top;
    },
    [root, sections],
  );
  const put = useCallback(
    (id: string, y: number) => {
      const now = yOf(id);
      if (now != null && Math.abs(now - y) > 0.5) scrollerOf(root.current!).scrollTop += now - y;
    },
    [root, yOf],
  );

  // the scroller outlives the leaf: a new one starts at its top, whatever the last one was scrolled to
  useLayoutEffect(() => {
    if (current === first) scrollerOf(root.current!).scrollTop = 0;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // before the paint: the frame that shows the new card shows it in place
  useLayoutEffect(() => {
    if (current === said.current) return;
    said.current = pin.current = current;
    titled.current = false;
    put(current, INSET);
  }, [current, put]);

  /** Call before a change that resizes cards above the reader; the page stands still through it. */
  const hold = useCallback(() => {
    const y = yOf(said.current);
    if (y != null) held.current = { id: said.current, y };
  }, [yOf]);
  useLayoutEffect(() => {
    if (!held.current) return;
    put(held.current.id, held.current.y);
    held.current = null;
  });

  useEffect(() => {
    const el = root.current!;
    const scroller = scrollerOf(el);
    let frame = 0;
    let last: { id: string; y: number } | null = null;
    const measure = () => {
      frame = 0;
      const box = scroller.getBoundingClientRect();
      if (!box.height) return; // not laid out: nothing is being read
      const all = sections();
      if (!all.length) return; // a last frame after the leaf has gone
      const spans: Span[] = all.map((s) => {
        const r = s.getBoundingClientRect();
        return { top: r.top - box.top, bottom: r.bottom - box.top };
      });
      calls.current.onShare(readShare(spans, box.height), endsSeen(spans, box.height, INSET));
      if (!pin.current) titled.current = spans[0]!.top > INSET + 8;
      const i = cardAt(spans, box.height);
      const id = all[i]?.dataset.card;
      if (!id) return;
      last = { id, y: spans[i]!.top };
      if (pin.current || id === said.current) return;
      said.current = id;
      calls.current.onCurrent(id);
    };
    const onScroll = () => (frame ||= requestAnimationFrame(measure));
    const byHand = () => void (pin.current = null);
    const onKey = (e: KeyboardEvent) => SCROLL_KEYS.has(e.key) && byHand();
    const sizes = new ResizeObserver(() => {
      if (pin.current) put(pin.current, INSET);
      else if (!NATIVE_ANCHOR && last) put(last.id, last.y);
      onScroll();
    });
    sizes.observe(el);
    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("wheel", byHand, { passive: true });
    scroller.addEventListener("touchmove", byHand, { passive: true });
    scroller.addEventListener("pointerdown", byHand, { passive: true });
    addEventListener("keydown", onKey);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("wheel", byHand);
      scroller.removeEventListener("touchmove", byHand);
      scroller.removeEventListener("pointerdown", byHand);
      removeEventListener("keydown", onKey);
    };
  }, [root, sections, put]);

  /** Also when the URL already names this card: a contents line must always move the page. */
  const jump = useCallback((id: string) => ((said.current = pin.current = id), (titled.current = false), put(id, INSET)), [put]);
  const scrollBy = useCallback((dy: number) => ((pin.current = null), void (scrollerOf(root.current!).scrollTop += dy)), [root]);
  /** The title is a step of its own: "next" leaves it for the first card, "previous" on the first card returns to it. */
  const walk = useCallback(
    (dir: 1 | -1) => {
      if (current !== first || (dir === 1) !== titled.current) return false;
      if (dir === 1) return jump(first), true;
      pin.current = null;
      titled.current = true;
      scrollerOf(root.current!).scrollTop = 0;
      return true;
    },
    [current, first, jump, root],
  );
  return { hold, jump, yOf, scrollBy, walk };
}
