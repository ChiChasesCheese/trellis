import type { DomainDoc } from "../contract";
import type { Tree } from "../tree";
import { pct } from "../strip";
import { fill, useT } from "../strings";
import "./NextPanel.css";

const href = (d: string, id: string) => `#/d/${encodeURIComponent(d)}/n/${encodeURIComponent(id)}`;

/** Three short lists the backend computed at export. The page decides nothing here. */
export function NextPanel({ domain, tree }: { domain: DomainDoc; tree: Tree }) {
  const t = useT();
  const n = domain.next;
  if (!n) return null;
  const title = (id: string) => tree.byId.get(id)?.title ?? id;
  const empty = !n.weak.length && !n.ready.length && !n.sealed && !n.uncovered;
  return (
    <section class="next" aria-label={t.nextAria}>
      {n.weak.length > 0 && (
        <>
          <h3>{t.nextWeak}</h3>
          <ol>
            {n.weak.map((w) => (
              <li key={w.id} class="weak">
                <a href={href(domain.id, w.id)}>{title(w.id)}</a>
                <span class="why num">{fill(t.nextHold, { pct: pct(w.hold) })}</span>
              </li>
            ))}
          </ol>
        </>
      )}
      {n.ready.length > 0 && (
        <>
          <h3>{t.nextReady}</h3>
          <ol>
            {n.ready.map((r) => (
              <li key={r.id}>
                <a href={href(domain.id, r.id)}>{title(r.id)}</a>
                {r.core && <span class="why why--tag">{t.nextCore}</span>}
              </li>
            ))}
          </ol>
        </>
      )}
      {(n.sealed > 0 || n.uncovered > 0) && (
        <p>
          {n.sealed > 0 && <>{fill(t.nextSealed, { n: n.sealed })}</>}
          {n.sealed > 0 && n.uncovered > 0 && "　·　"}
          {n.uncovered > 0 && <>{fill(t.nextUncovered, { n: n.uncovered })}</>}
        </p>
      )}
      {empty && <p>{t.nextEmpty}</p>}
    </section>
  );
}
