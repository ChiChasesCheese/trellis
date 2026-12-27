import { useCallback, useMemo, useState } from "preact/hooks";
import type { DomainDoc } from "../../../contract";
import { useKernel, useLog } from "../../kernel/hooks";
import type { Route } from "../../kernel/route";
import { choicesFrom, keyOf, propose, swap, type Budget, type Leg } from "./planning";
import { doneSince, legsOf, loadBudget, saveBudget, upNext, type Done } from "./sitting";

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

/** `route`: the one under way, from the journal; without it the page proposes one. */
export function usePlan(docs: DomainDoc[], route: Route | null): Plan {
  const log = useLog();
  const { journal } = useKernel();
  const [budget, keepBudget] = useState<Budget>(loadBudget);
  const [edited, setEdited] = useState<Leg[] | null>(null);
  const [refused, setRefused] = useState<ReadonlySet<string>>(new Set());

  const choices = useMemo(() => choicesFrom(docs, log), [docs, log]);
  const fresh = useMemo(() => propose(choices, budget), [choices, budget]);
  const begun = useMemo(() => route && legsOf(route, docs, log), [route, docs, log]);
  const legs = begun ?? edited ?? fresh;
  const done = useMemo(() => route && route.stops.map((s) => doneSince(log, route.at, s)), [route, log]);
  const next = done ? upNext(legs, done) : legs.length ? 0 : -1;

  const clear = useCallback(() => (setEdited(null), setRefused(new Set())), []);
  const setBudget = useCallback((b: Budget) => (clear(), saveBudget(b), keepBudget(b)), [clear]);
  const change = (i: number) => {
    const no = new Set(refused).add(keyOf(legs[i]!));
    const to = swap(choices, legs, i, budget, no);
    if (to) setEdited(to), setRefused(no);
    return !!to;
  };
  const begin = () => {
    const leg = legs[Math.max(0, next)] ?? null;
    // a route walked to its end begins again, as a new one
    if (leg && (!route || next < 0)) journal.set(() => ({ route: { at: Date.now(), stops: legs.map(({ domain, node, title, lang }) => ({ domain, node, title, lang })) } }));
    return leg;
  };
  const drop = () => (clear(), journal.set(() => ({ route: null }), "route"));
  return { budget, legs, done, next, setBudget, change, begin, drop };
}
