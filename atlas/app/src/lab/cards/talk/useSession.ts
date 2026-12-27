import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import type { CardLine } from "../../../contract";
import { pause, ready, resume, turn, type Session } from "./session";
import { loadSession, saveSession } from "./store";

const kept = new Map<string, Session>(); // a look at the map pauses a rehearsal, it does not end it

/** The rehearsal of one leaf (`key`: subject and leaf). The URL's card and the question being asked are one thing: a change of either moves the other. */
export function useSession(key: string, cards: CardLine[], current: string, onCurrent: (id: string) => void) {
  const [s, set] = useState<Session>(() => kept.get(key) ?? loadSession(key, cards.map((c) => c.id)) ?? ready(cards[0]!.id));
  const live = useRef(s);
  // the shell hands over a new function on every render: were `update` to change with it, the effect below would stop the time
  const tell = useRef(onCurrent);
  tell.current = onCurrent;
  const update = useCallback(
    (f: (s: Session, now: number) => Session) => {
      const next = f(live.current, Date.now());
      if (next === live.current) return next;
      const moved = next.phase !== "ready" && next.card !== live.current.card;
      live.current = next;
      kept.set(key, next);
      saveSession(key, next);
      set(next);
      if (moved) tell.current(next.card);
      return next;
    },
    [key],
  );
  const first = useRef(true);
  useEffect(() => {
    // the reader went to another card (J, K, a link); the summary stays until they do
    if (current !== live.current.card) update((x, now) => turn(first.current && x.phase !== "ready" ? pause(x, now) : x, current, now));
    first.current = false;
  }, [current, update]);
  useEffect(() => {
    const away = () => document.hidden && update(pause);
    const leave = () => update(pause);
    document.addEventListener("visibilitychange", away);
    addEventListener("pagehide", leave);
    return () => {
      document.removeEventListener("visibilitychange", away);
      removeEventListener("pagehide", leave);
      live.current = pause(live.current, Date.now());
      kept.set(key, live.current);
      saveSession(key, live.current);
    };
  }, [key, update]);
  return { s, update, toggle: useCallback(() => update((x, now) => (x.since === null ? resume(x, now) : pause(x, now))), [update]) };
}

/** Re-renders once a second while time runs, and not at all otherwise. */
export function useNow(running: boolean): number {
  const [now, set] = useState(Date.now);
  useEffect(() => {
    if (!running) return;
    set(Date.now());
    const t = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running]);
  return running ? Math.max(now, 0) : now;
}
