import { useCallback, useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { DomainDoc } from "../../../contract";
import { useKernel, useLog } from "../../kernel/hooks";
import type { Route } from "../../kernel/route";
import { choicesFrom, keyOf, propose, swap, timeOf, type Budget, type Leg } from "./planning";
import { doneSince, legsOf, loadBudget, saveBudget, upNext, type Done } from "./sitting";
import { useTexts, type Texts } from "./useTexts";

/** how long the page waits for the text of a proposal before it shows the guessed minutes */
const PATIENCE = 1500;

export interface Plan {
  budget: Budget;
  /** null while the first proposal is being measured */
  legs: Leg[] | null;
  /** null before the route is begun; then one entry per leg */
  done: Done[] | null;
  /** the leg the button opens; -1 when every one has been opened */
  next: number;
  texts: Texts;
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

  // A proposal is measured before it is shown: its files are read, the minutes put right, and what then fits is proposed
  // again, until nothing new has to be read. So the list never changes under the reader; late files only correct a number.
  const [read, setRead] = useState<Texts>(new Map());
  const choices = useMemo(() => choicesFrom(docs, log, read), [docs, log, read]);
  const fresh = useMemo(() => propose(choices, budget), [choices, budget]);
  const { texts, waiting } = useTexts(docs, route?.stops ?? edited ?? fresh);
  useEffect(() => setRead(texts), [texts]);
  const settled = !waiting && read === texts;
  const [late, setLate] = useState<DomainDoc[] | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setLate(docs), PATIENCE);
    return () => clearTimeout(t);
  }, [docs, route]);
  // `guessed`: patience ran out, and what is on the page stays there
  const shown = useRef<{ legs: Leg[] | null; docs: DomainDoc[]; budget: Budget; guessed: boolean }>({ legs: null, docs, budget, guessed: false });
  const s = shown.current;
  if (s.docs !== docs || route) Object.assign(s, { legs: null, docs, guessed: false });
  if (s.budget !== budget) Object.assign(s, { budget, guessed: false });
  if (!route && settled && !s.guessed) s.legs = fresh;
  else if (!route && !s.legs && late === docs) Object.assign(s, { legs: fresh, guessed: true });

  const begun = useMemo(() => route && legsOf(route, docs, log, texts), [route, docs, log, texts]);
  const legs = begun ?? (edited ?? s.legs)?.map((x) => ({ ...x, ...timeOf(texts, x, x.cards) })) ?? null;
  const done = useMemo(() => route && route.stops.map((s) => doneSince(log, route.at, s)), [route, log]);
  const next = done && legs ? upNext(legs, done) : legs?.length ? 0 : -1;

  const clear = useCallback(() => (setEdited(null), setRefused(new Set())), []);
  const setBudget = useCallback((b: Budget) => (clear(), saveBudget(b), keepBudget(b)), [clear]);
  const change = (i: number) => {
    if (!legs) return false;
    const no = new Set(refused).add(keyOf(legs[i]!));
    const to = swap(choices, legs, i, budget, no);
    if (to) setEdited(to), setRefused(no);
    return !!to;
  };
  const begin = () => {
    const leg = legs?.[Math.max(0, next)] ?? null;
    if (leg && !route) journal.set(() => ({ route: { at: Date.now(), stops: legs!.map(({ domain, node, title, lang }) => ({ domain, node, title, lang })) } }));
    return leg;
  };
  const drop = () => (clear(), journal.set(() => ({ route: null }), "route"));
  return { budget, legs, done, next, texts, setBudget, change, begin, drop };
}
