import { useCallback, useMemo, useState } from "preact/hooks";
import type { CardLine } from "../../../contract";
import type { TNode } from "../../../tree";
import { useKernel } from "../../kernel/hooks";
import type { Log } from "../../kernel/journal";
import { postures, type Asking } from "./posture";

interface Memory {
  /** what was known when the chapter was opened: a card does not change its posture while it is being read */
  tries: Log["tries"];
  flips: Record<string, boolean>;
}
const visits = new Map<string, Memory>();
let everyCard = false; // "ask every time" lasts for the visit; "show all" is a saved preference (journal.prefs.open)

/** Which answers are open. Survives a trip to the map and back (the stage is unmounted while the map has the focus). */
export function useAnswers(cards: CardLine[], node: TNode, openAll: boolean) {
  const { journal } = useKernel();
  const [every, setEvery] = useState(everyCard);
  const [memory, setMemory] = useState<Memory>(() => visits.get(node.id) ?? { tries: journal.get().tries, flips: {} });
  const asking: Asking = openAll ? "none" : every ? "all" : "some";
  const stance = useMemo(() => postures(cards, node, memory.tries, asking), [cards, node, memory.tries, asking]);
  const keep = useCallback((m: Memory) => (visits.set(node.id, m), setMemory(m)), [node.id]);
  const isOpen = (i: number) => memory.flips[cards[i]!.id] ?? stance[i]!.kind === "tell";
  const flip = useCallback((id: string, open: boolean) => keep({ ...(visits.get(node.id) ?? memory), flips: { ...(visits.get(node.id) ?? memory).flips, [id]: open } }), [keep, node.id, memory]);
  const setAsking = useCallback(
    (a: Asking) => {
      everyCard = a === "all" || (a === "none" && everyCard);
      setEvery(everyCard);
      journal.pref("open", a === "none");
      keep({ ...memory, flips: {} });
    },
    [journal, keep, memory],
  );
  return { asking, setAsking, stance, isOpen, flip };
}
