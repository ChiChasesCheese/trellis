import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import { hrefOf, NO_MEMORY, parsePlace, remember, samePlace, step, type Memory, type Move, type Place } from "../kernel/place";

export interface Going {
  place: Place;
  /** where a move would lead, for links and for warming what it needs */
  peek: (m: Move) => Place;
  /** `quiet`: the reader drifted (next card, scrolled): the URL follows but Back does not step through it */
  go: (m: Move, quiet?: boolean) => void;
}

/** The URL is the state. `apply` runs the change (the shell passes the transition); Back and Forward go through it too. */
export function usePlace(apply: (from: Place, to: Place, change: () => void) => void): Going {
  const [place, setPlace] = useState(() => parsePlace(location.hash));
  const now = useRef(place);
  const mem = useRef<Memory>(remember(NO_MEMORY, place));
  const run = useRef(apply);
  run.current = apply;

  const land = useCallback((to: Place) => {
    const from = now.current;
    mem.current = remember(mem.current, to);
    now.current = to;
    run.current(from, to, () => setPlace(to));
  }, []);
  const peek = useCallback((m: Move) => step(now.current, m, mem.current), []);
  const go = useCallback(
    (m: Move, quiet = false) => {
      const to = peek(m);
      if (samePlace(to, now.current)) return;
      history[quiet ? "replaceState" : "pushState"](null, "", location.pathname + location.search + hrefOf(to));
      land(to);
    },
    [peek, land],
  );
  useEffect(() => {
    // Back, Forward and plain links (`<a href="#/...">`) all end here
    const on = () => {
      const to = parsePlace(location.hash);
      if (!samePlace(to, now.current)) land(to);
    };
    addEventListener("popstate", on);
    addEventListener("hashchange", on);
    return () => {
      removeEventListener("popstate", on);
      removeEventListener("hashchange", on);
    };
  }, [land]);
  return { place, peek, go };
}
