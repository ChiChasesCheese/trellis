import { useCallback, useEffect, useRef, useState } from "preact/hooks";

/** A place the reader has got to, once there is something to show for it. */
export interface Arrival {
  /** changes when the reader is somewhere else */
  key: string;
  /** the heading first, then what contains it (the site is added here) */
  names: string[];
  count?: string;
  /** take the focus to the page's heading even where the view has a nearer one */
  toTop?: boolean;
  /** the view looks after focus itself (the slides) */
  keepFocus?: boolean;
}

export interface Arrivals {
  arrive: (a: Arrival) => void;
  /** put words in the page's one live region */
  say: (words: string) => void;
  status: string;
}

// controls that outlive a route change: the reader is still using them
const STAYS = "input, textarea, select, .rail *, .cardnav *";

/** What a route change owes a reader who cannot see it happen: a title, one announcement, and focus on the new heading
 * (marked `data-heading`). Not on first load: the browser has already started that page from the top. */
export function useArrivals(site: string | null): Arrivals {
  const [status, setStatus] = useState("");
  const navigated = useRef(false);
  const last = useRef<string | null>(null);
  useEffect(() => {
    const on = () => (navigated.current = true);
    // "try again" takes itself away: what it brought is an arrival too
    const again = (e: Event) => (e.target as Element | null)?.closest?.("[data-again]") && on();
    addEventListener("hashchange", on);
    addEventListener("click", again, true);
    return () => (removeEventListener("hashchange", on), removeEventListener("click", again, true));
  }, []);
  const arrive = useCallback(
    (a: Arrival) => {
      if (site === null) return;
      document.title = [...a.names, site].map((n) => n.replace(/[。.]$/, "")).join(" · "); // a message as a title has no full stop
      if (a.key === last.current) return;
      last.current = a.key;
      setStatus([a.names[0], a.count].filter(Boolean).join("，"));
      if (!navigated.current || a.keepFocus || document.activeElement?.matches(STAYS)) return;
      const heading = (!a.toTop && document.querySelector<HTMLElement>("[data-heading]")) || document.querySelector<HTMLElement>("h1");
      if (!heading) return;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    },
    [site],
  );
  return { arrive, say: setStatus, status };
}
