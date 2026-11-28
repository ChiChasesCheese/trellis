import type { DomainDoc } from "../contract";
import type { Tree } from "../tree";
import { pct } from "../strip";
import "./NextPanel.css";

const href = (d: string, id: string) => `#/d/${encodeURIComponent(d)}/n/${encodeURIComponent(id)}`;

/** Three short lists the backend computed at export. The page decides nothing here. */
export function NextPanel({ domain, tree }: { domain: DomainDoc; tree: Tree }) {
  const n = domain.next;
  if (!n) return null;
  const title = (id: string) => tree.byId.get(id)?.title ?? id;
  const empty = !n.weak.length && !n.ready.length && !n.sealed && !n.uncovered;
  return (
    <section class="next" aria-label="接下来">
      {n.weak.length > 0 && (
        <>
          <h3>先补</h3>
          <ol>
            {n.weak.map((w) => (
              <li key={w.id} class="weak">
                <a href={href(domain.id, w.id)}>{title(w.id)}</a>
                <span class="why num">记得住 {pct(w.hold)}</span>
              </li>
            ))}
          </ol>
        </>
      )}
      {n.ready.length > 0 && (
        <>
          <h3>可以开始</h3>
          <ol>
            {n.ready.map((r) => (
              <li key={r.id}>
                <a href={href(domain.id, r.id)}>{title(r.id)}</a>
                {r.core && <span class="why">核心</span>}
              </li>
            ))}
          </ol>
        </>
      )}
      {(n.sealed > 0 || n.uncovered > 0) && (
        <p>
          {n.sealed > 0 && <>等前置 {n.sealed} 个</>}
          {n.sealed > 0 && n.uncovered > 0 && "　·　"}
          {n.uncovered > 0 && <>待写 {n.uncovered} 个</>}
        </p>
      )}
      {empty && <p>现在没有要补的，也没有可以开始的。</p>}
    </section>
  );
}
