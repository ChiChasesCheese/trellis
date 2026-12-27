import { useCallback, useMemo, useState } from "preact/hooks";
import type { CardLine } from "../../../contract";
import type { TNode } from "../../../tree";
import { useKernel } from "../../kernel/hooks";
import type { Log } from "../../kernel/journal";
import { elsewhere, marksSince, openedAt } from "../../kernel/since";
import { postures, type Asking } from "./posture";

interface Memory {
  since: number;
  /** what was known when the leaf was opened: a card does not change its posture while it is being read */
  tries: Log["tries"];
  flips: Record<string, boolean>;
}
const visits = new Map<string, Memory>();
let everyCard = false; // "ask every time" lasts for the visit; "show all" is a saved preference (journal.prefs.open)

function recall(key: string, log: Log, domain: string, node: string): Memory {
  const had = visits.get(key);
  if (had && had.since >= elsewhere(log, domain, node)) return had;
  const since = openedAt(log, domain, node);
  return { since, tries: Object.fromEntries(Object.entries(log.tries).filter(([, t]) => t.at < since)), flips: {} };
}

/** Which answers are open. Survives a trip to the map and back (the stage is unmounted while the map has the focus). */
export function useAnswers(cards: CardLine[], domain: string, node: TNode, log: Log) {
  const { journal } = useKernel();
  const key = `${domain}/${node.id}`;
  const [every, setEvery] = useState(everyCard);
  const [memory, setMemory] = useState<Memory>(() => recall(key, journal.get(), domain, node.id));
  const asking: Asking = log.prefs.open ? "none" : every ? "all" : "some";
  const stance = useMemo(() => postures(cards, node, memory.tries, asking), [cards, node, memory.tries, asking]);
  const marks = useMemo(() => marksSince(cards.map((c) => c.id), log.tries, memory.since), [cards, log.tries, memory.since]);
  const keep = useCallback((m: Memory) => (visits.set(key, m), setMemory(m)), [key]);
  // a card marked in this opening, here or in another reader, has been answered
  const isOpen = (i: number) => memory.flips[cards[i]!.id] ?? (stance[i]!.kind === "tell" || !!marks[cards[i]!.id]);
  const flip = useCallback(
    (id: string, open: boolean) => {
      const latest = visits.get(key);
      const m = latest?.since === memory.since ? latest : memory; // two flips in one frame both count
      keep({ ...m, flips: { ...m.flips, [id]: open } });
    },
    [keep, key, memory],
  );
  const setAsking = useCallback(
    (a: Asking) => {
      everyCard = a === "all" || (a === "none" && everyCard);
      setEvery(everyCard);
      journal.pref("open", a === "none");
      keep({ ...memory, flips: {} });
    },
    [journal, keep, memory],
  );
  return { asking, setAsking, stance, isOpen, flip, marks };
}
