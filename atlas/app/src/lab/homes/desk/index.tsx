import { useMemo, useState } from "preact/hooks";
import { useLog } from "../../kernel/hooks";
import type { HomeProps } from "../../kernel/protocol";
import { Colophon } from "./Colophon";
import { Hello } from "./Hello";
import { Kept } from "./Kept";
import { Resume } from "./Resume";
import { Route } from "./Route";
import { Subjects } from "./Subjects";
import { isNew, planFrom } from "./choose";
import { useDocs } from "./useDocs";
import { routeOf } from "./sitting";
import { usePlan } from "./usePlan";
import "./desk.css";

/** Where a session starts. One page: what the journal holds decides what comes first. */
export default function Desk(props: HomeProps) {
  const { atlas } = props;
  const log = useLog();
  const [now] = useState(Date.now);
  const fresh = isNew(log);
  const under = useMemo(() => routeOf(log, now), [log, now]);
  // the subjects to plan from, and those a route under way passes through
  const ids = useMemo(() => {
    const known = new Set(atlas.index.domains.map((d) => d.id));
    return [...new Set([...planFrom(atlas.index.domains, log, atlas.lang), ...(under?.stops ?? []).map((s) => s.domain).filter((d) => known.has(d))])];
  }, [atlas, log, under]);
  const { state, docs, retry } = useDocs(ids);
  const plan = usePlan(docs, under);
  const route = <Route {...props} plan={plan} state={state} retry={retry} />;
  const shared = { ...props, log, docs, now };
  return (
    <main class="desk">
      {fresh ? (
        <>
          <Hello {...props} doc={docs[0]} />
          <Subjects {...props} />
          {route}
        </>
      ) : (
        <>
          <div class="desk-top">
            <div>
              <Resume {...shared} />
              {route}
            </div>
            <Kept {...shared} />
          </div>
          <Subjects {...props} />
        </>
      )}
      <Colophon {...props} fresh={fresh} />
    </main>
  );
}
