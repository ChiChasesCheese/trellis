import { flushSync } from "preact/compat";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { Commands, resolve } from "../../kernel/commands";
import { useKernel, useWorld, type Kernel } from "../../kernel/hooks";
import { Journal } from "../../kernel/journal";
import { NO_MEMORY, remember, samePlace, step, type Memory, type Move, type Place } from "../../kernel/place";
import type { Atlas, CardHandle, MapHandle } from "../../kernel/protocol";
import { carry } from "./carry";
import { benchCommands } from "./commands";
import { pressOf } from "./keys";
import { rectText, startDomain, type Trip } from "./trace";

/** The last arguments or result of each member of the contract, and which one was used last. */
export interface Calls {
  text: Readonly<Record<string, string>>;
  last: string | null;
}

/** A whole shell in small, on the kernel alone: its own place, commands and journal, so nothing here moves the real page. */
export function useBench(atlas: Atlas) {
  const outer = useKernel();
  const [commands] = useState(() => new Commands());
  const [journal] = useState(() => new Journal(null));
  const kernel: Kernel = useMemo(() => ({ ...outer, commands, journal }), [outer, commands, journal]);

  const [place, setPlace] = useState<Place>(() => ({ at: "map", domain: startDomain(atlas.index.domains), node: null }));
  const [trip, setTrip] = useState<Trip | null>(null);
  const [calls, setCalls] = useState<Calls>({ text: {}, last: null });
  const now = useRef(place);
  const memory = useRef<Memory>(remember(NO_MEMORY, place));
  const key = useRef<string | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const map = useRef<MapHandle | null>(null);
  const card = useRef<CardHandle | null>(null);
  const still = useRef(atlas.still);
  still.current = atlas.still;

  const remote = useWorld(outer.loader, place.at === "map" || place.at === "card" ? place.domain : null);
  const world = remote?.status === "ok" ? remote.data : null;

  const reading = place.at === "card" ? place.node : null;
  useEffect(() => void (world && reading && world.warm(reading)), [world?.id, reading]); // eslint-disable-line react-hooks/exhaustive-deps

  const note = useCallback((name: string, text: string) => setCalls((c) => ({ text: { ...c.text, [name]: text }, last: name })), []);

  const go = useCallback(
    (move: Move) => {
      const from = now.current;
      const to = step(from, move, memory.current);
      // the bench has two focuses only: the way out of the outermost map leads nowhere here
      if (to.at === "home" || to.at === "making") return;
      const cross = from.at !== to.at;
      const ends = (at: Place["at"]) => (at === "map" ? (map.current?.rectOf(("node" in to && to.node) || "") ?? null) : (card.current?.anchor()?.getBoundingClientRect() ?? null));
      const start = cross ? ends(from.at) : null;
      const held = stage.current?.contains(document.activeElement) ?? false;
      now.current = to;
      memory.current = remember(memory.current, to);
      flushSync(() => {
        setTrip({ key: key.current, from, move, to });
        if (!samePlace(from, to)) setPlace(to);
      });
      // what had the focus may be asleep or gone: the keys must stay here
      if (held && (cross || !stage.current?.contains(document.activeElement))) stage.current?.querySelector<HTMLElement>(`[data-pane="${to.at}"]`)?.focus({ preventScroll: true });
      if (!cross) return;
      const end = ends(to.at);
      note("rectOf", rectText(to.at === "card" ? start : end));
      if (start?.width && end?.width && stage.current && !still.current) carry(stage.current, start, end);
    },
    [note],
  );

  // before the next paint, as in the real shell
  useLayoutEffect(() => commands.add(benchCommands({ place, world, go, map: () => map.current, card: () => card.current })), [commands, place, world, go]);

  const run = useCallback((combo: string, act: () => void | boolean) => {
    key.current = combo;
    const out = act();
    key.current = null;
    return out;
  }, []);
  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const combo = pressOf(e);
      const out = combo && resolve(commands.all(), combo, now.current, null);
      if (combo && out && "hit" in out && run(combo, out.hit.run) !== false) e.preventDefault();
    },
    [commands, run],
  );
  return { kernel, place, trip, calls, note, remote, world, go, run, onKeyDown, stage, map, card };
}
export type BenchState = ReturnType<typeof useBench>;
