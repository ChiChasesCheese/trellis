import { useCallback, useEffect, useMemo, useState } from "preact/hooks";
import type { DomainDoc } from "../../../contract";
import { useKernel, useLog } from "../../kernel/hooks";
import { choicesFrom, keyOf, propose, swap, type Budget, type Leg } from "./planning";
import { doneSince, loadDesk, saveDesk, upNext, type Desk, type Done } from "./sitting";

export interface Plan {
  budget: Budget;
  legs: Leg[];
  /** null before the route is begun; then one entry per leg */
  done: Done[] | null;
  /** the leg the button opens; -1 when every one has been opened */
  next: number;
  setBudget: (b: Budget) => void;
  /** false: there is no other leaf to offer */
  change: (i: number) => boolean;
  begin: () => Leg | null;
  drop: () => void;
}

export function usePlan(docs: DomainDoc[]): Plan {
  const log = useLog();
  const { journal } = useKernel();
  const [desk, setDesk] = useState<Desk>(loadDesk);
  const [edited, setEdited] = useState<Leg[] | null>(null);
  const [refused, setRefused] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => saveDesk(desk), [desk]);

  const choices = useMemo(() => choicesFrom(docs, log), [docs, log]);
  const fresh = useMemo(() => propose(choices, desk.budget), [choices, desk.budget]);
  const legs = desk.begun?.legs ?? edited ?? fresh;
  const done = useMemo(() => desk.begun && desk.begun.legs.map((leg) => doneSince(log, desk.begun!.at, leg)), [desk.begun, log]);
  const next = done ? upNext(legs, done) : legs.length ? 0 : -1;

  const setBudget = useCallback((budget: Budget) => (setEdited(null), setRefused(new Set()), setDesk({ budget, begun: null })), []);
  const change = (i: number) => {
    const no = new Set(refused).add(keyOf(legs[i]!));
    const to = swap(choices, legs, i, desk.budget, no);
    if (to) setEdited(to), setRefused(no);
    return !!to;
  };
  const begin = () => {
    const leg = legs[Math.max(0, next)] ?? null;
    if (leg && !desk.begun) {
      const to = { ...desk, begun: { at: Date.now(), legs } };
      saveDesk(to); // now: opening the leaf unmounts this page before effects run
      setDesk(to);
      journal.set(() => ({ route: { at: to.begun.at, stops: legs.map(({ domain, node, title, lang }) => ({ domain, node, title, lang })) } }));
    }
    return leg;
  };
  const drop = () => (journal.set(() => ({ route: null })), setEdited(null), setRefused(new Set()), setDesk({ ...desk, begun: null }));
  return { budget: desk.budget, legs, done, next, setBudget, change, begin, drop };
}
