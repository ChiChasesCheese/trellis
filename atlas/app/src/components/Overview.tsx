import type { DailyDoc, IndexDoc, SortKey } from "../contract";
import { useApp } from "../context";
import { rich, useT, type Strings } from "../strings";
import { CatalogueTable } from "./CatalogueTable";
import { Heatmap } from "./Heatmap";
import "./Overview.css";

type DefKey = "reach" | "hold" | "weak" | "ready" | "sealed";
const defs = (t: Strings): [string, DefKey][] => [
  [t.defReach, "reach"], [t.defHold, "hold"], [t.defWeak, "weak"], [t.defReady, "ready"], [t.defSealed, "sealed"],
];

export function Overview({ index, daily, sort, onSort }: { index: IndexDoc; daily: DailyDoc; sort: SortKey; onSort: (k: SortKey) => void }) {
  const { site } = useApp();
  const t = useT();
  const ds = index.domains;
  const studied = ds.reduce((a, d) => a + (d.studied ?? 0), 0);
  const cards = ds.reduce((a, d) => a + d.cards, 0);
  const has = index.snapshot_date != null;
  const shown = defs(t).filter(([, k]) => site.definitions?.[k]);
  return (
    <div class="ov">
      <p class="ov-total">
        {rich(t.domainsTotal, { n: <b>{ds.length}</b> })}
        {has ? (
          <>
            <span class="nw">{rich(t.learned, { studied: <b>{studied.toLocaleString("en-US")}</b>, cards: cards.toLocaleString("en-US") })}</span>
            <span class="asof">{rich(t.asOf, { date: index.snapshot_date })}</span>
          </>
        ) : (
          <>
            {rich(t.cardsOnly, { cards: <b>{cards.toLocaleString("en-US")}</b> })}
            <span class="asof">{t.noDataMapOk}</span>
          </>
        )}
      </p>
      {site.tagline?.trim() && <p class="ov-tagline">{site.tagline.trim()}</p>}
      <CatalogueTable domains={ds} sort={sort} onSort={onSort} />
      <h2>{t.heatTitle}</h2>
      {has && Object.keys(daily.daily).length ? (
        <Heatmap daily={daily.daily} end={daily.date ?? index.snapshot_date!} />
      ) : (
        <p class="empty">{t.noData}</p>
      )}
      {(shown.length > 0 || index.reach_definition) && (
        <details class="defs">
          <summary>{t.defsTitle}</summary>
          <dl>
            <dt>{t.defReach}</dt>
            <dd>{site.definitions?.reach ?? index.reach_definition}</dd>
            {shown.filter(([, k]) => k !== "reach").map(([l, k]) => (
              <div key={k}>
                <dt>{l}</dt>
                <dd>{site.definitions![k]}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </div>
  );
}
