import type { DailyDoc, IndexDoc, SortKey } from "../contract";
import { useApp } from "../context";
import { CatalogueTable } from "./CatalogueTable";
import { Heatmap } from "./Heatmap";
import "./Overview.css";

const DEFS: [string, "reach" | "hold" | "weak" | "ready" | "sealed"][] = [
  ["学过", "reach"], ["记得住", "hold"], ["弱项", "weak"], ["可开始", "ready"], ["等前置", "sealed"],
];

export function Overview({ index, daily, sort, onSort }: { index: IndexDoc; daily: DailyDoc; sort: SortKey; onSort: (k: SortKey) => void }) {
  const { site } = useApp();
  const ds = index.domains;
  const studied = ds.reduce((a, d) => a + (d.studied ?? 0), 0);
  const cards = ds.reduce((a, d) => a + d.cards, 0);
  const has = index.snapshot_date != null;
  const defs = DEFS.filter(([, k]) => site.definitions?.[k]);
  return (
    <div class="ov">
      <p class="ov-total">
        <b>{ds.length}</b> 个领域，
        {has ? (
          <>
            学过 <b>{studied.toLocaleString("en-US")}</b> / {cards.toLocaleString("en-US")} 张卡
            <span class="asof">截至 {index.snapshot_date}</span>
          </>
        ) : (
          <>
            共 <b>{cards.toLocaleString("en-US")}</b> 张卡。<span class="asof">还没有学习数据，地图照常可看。</span>
          </>
        )}
      </p>
      <CatalogueTable domains={ds} sort={sort} onSort={onSort} />
      <h2>最近 26 周，每天复习的卡片数</h2>
      {has && Object.keys(daily.daily).length ? (
        <Heatmap daily={daily.daily} end={daily.date ?? index.snapshot_date!} />
      ) : (
        <p class="empty">还没有学习数据。</p>
      )}
      {(defs.length > 0 || index.reach_definition) && (
        <details class="defs">
          <summary>这些数字怎么算</summary>
          <dl>
            <dt>学过</dt>
            <dd>{site.definitions?.reach ?? index.reach_definition}</dd>
            {defs.filter(([, k]) => k !== "reach").map(([l, k]) => (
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
