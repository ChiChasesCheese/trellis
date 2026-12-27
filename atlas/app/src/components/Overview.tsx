import { readProfile, type DailyDoc, type IndexDoc, type Lang, type Site, type SortKey } from "../contract";
import { useApp } from "../context";
import { fill, rich, useT, type Strings } from "../strings";
import { CatalogueTable } from "./CatalogueTable";
import { Heatmap } from "./Heatmap";
import "./Overview.css";

type DefKey = "reach" | "hold" | "weak" | "ready" | "sealed";
const defs = (t: Strings): [DefKey, string, string][] => [
  ["reach", t.defReach, t.dxReach], ["hold", t.defHold, t.dxHold], ["weak", t.defWeak, t.dxWeak], ["ready", t.defReady, t.dxReady], ["sealed", t.defSealed, t.dxSealed],
];

/** The export's sentences are in the site's language; in the other one the app words them itself, with its thresholds. */
function definitions(site: Site, lang: Lang, t: Strings, reach: string): [string, string][] {
  const own = lang === (site.lang === "en" ? "en" : "zh");
  const th = site.thresholds;
  return defs(t).flatMap(([k, label, text]): [string, string][] => {
    if (own) {
      const said = site.definitions?.[k] ?? (k === "reach" ? reach : undefined);
      return said ? [[label, said]] : [];
    }
    return th ? [[label, fill(text, { mature: th.mature_days, min: th.min_seen, weak: th.weak_below, seals: th.seals_at })]] : [];
  });
}

interface Props {
  index: IndexDoc;
  daily: DailyDoc;
  lang: Lang;
  sort: SortKey;
  onSort: (k: SortKey) => void;
}

export function Overview({ index, daily, lang, sort, onSort }: Props) {
  const { site, external } = useApp();
  const t = useT();
  const { about, author, links } = readProfile(site, lang, external);
  const ds = index.domains;
  const studied = ds.reduce((a, d) => a + (d.studied ?? 0), 0);
  const cards = ds.reduce((a, d) => a + d.cards, 0);
  const has = index.snapshot_date != null;
  const shown = definitions(site, lang, t, index.reach_definition);
  return (
    <main class="ov">
      <h1>{site.title}</h1>
      {site.tagline?.trim() && <p class="ov-tagline">{site.tagline.trim()}</p>}
      {about && <p class="ov-about">{about}</p>}
      {(author || links.length > 0) && (
        <p class="ov-by">
          {author && (
            <span>
              {t.author} {author.href ? <a href={author.href} rel="noopener">{author.name}</a> : author.name}
            </span>
          )}
          {links.map((l) => (
            <a key={l.href} href={l.href} rel="noopener">
              {l.label}
            </a>
          ))}
        </p>
      )}
      <div class="ov-state">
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
        <div class="ov-heat">
          <h2>{t.heatTitle}</h2>
          {has && Object.keys(daily.daily).length ? (
            <Heatmap daily={daily.daily} end={daily.date ?? index.snapshot_date!} />
          ) : (
            <p class="empty">{t.noData}</p>
          )}
        </div>
      </div>
      <CatalogueTable domains={ds} sort={sort} onSort={onSort} />
      {shown.length > 0 && (
        <details class="defs">
          <summary>{t.defsTitle}</summary>
          <dl>
            {shown.map(([label, text]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </main>
  );
}
