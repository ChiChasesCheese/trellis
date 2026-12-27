import { useContentLang } from "../context";
import type { DomainDoc } from "../contract";
import type { Tree } from "../tree";
import { pct } from "../strip";
import { domainHref } from "../router";
import { fill, useT } from "../strings";
import "./NextPanel.css";

/** Three short lists the backend computed at export. The page decides nothing here. */
export function NextPanel({ domain, tree }: { domain: DomainDoc; tree: Tree }) {
  const t = useT();
  const content = useContentLang();
  const n = domain.next;
  if (!n) return null;
  const title = (id: string) => tree.byId.get(id)?.title ?? id;
  // the export lists the first few; the first page counts them all
  const more = (domain.ready_count ?? 0) - n.ready.length;
  const empty = !n.weak.length && !n.ready.length && !n.sealed && !n.uncovered;
  return (
    <section class="next" aria-label={t.nextAria}>
      {n.weak.length > 0 && (
        <>
          <h3>{t.nextWeak}</h3>
          <ol lang={content}>
            {n.weak.map((w) => (
              <li key={w.id} class="weak">
                <a href={domainHref(domain.id, { node: w.id })}>{title(w.id)}</a>
                <span class="why num">{fill(t.nextHold, { pct: pct(w.hold) })}</span>
              </li>
            ))}
          </ol>
        </>
      )}
      {n.ready.length > 0 && (
        <>
          <h3>{t.nextReady}</h3>
          <ol lang={content}>
            {n.ready.map((r) => (
              <li key={r.id}>
                <a href={domainHref(domain.id, { node: r.id })}>{title(r.id)}</a>
                {r.core && <span class="why why--tag">{t.nextCore}</span>}
              </li>
            ))}
          </ol>
          {more > 0 && <p>{fill(t.nextMore, { n: more })}</p>}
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
