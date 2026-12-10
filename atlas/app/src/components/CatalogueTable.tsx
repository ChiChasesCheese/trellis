import type { IndexDomain, SortKey } from "../contract";
import { readyCount, shortTitle, sortDomains, weakCount } from "../catalogue";
import { pct } from "../strip";
import { fill, useT, type Strings } from "../strings";
import { Strip } from "./Strip";
import "./CatalogueTable.css";

interface Col {
  key: SortKey | null;
  label: string;
  cls?: string;
  hint?: string;
}
const cols = (t: Strings): Col[] => [
  { key: "order", label: t.colDomain },
  { key: "reach", label: t.colReach, cls: "strip-cell" },
  { key: "studied", label: t.colStudiedCards, cls: "r" },
  { key: "hold", label: t.colHold, cls: "r" },
  { key: "weak", label: t.colWeak, cls: "r" },
  { key: "ready", label: t.colReady, cls: "r hide-s ready", hint: t.colReadyHint },
];

export function CatalogueTable({ domains, sort, onSort }: { domains: IndexDomain[]; sort: SortKey; onSort: (k: SortKey) => void }) {
  const t = useT();
  const rows = sortDomains(domains, sort);
  // a column of dashes says nothing: 弱项 shows only once some domain has a weak leaf
  const anyWeak = rows.some((d) => weakCount(d) > 0);
  const shown = cols(t).filter((c) => c.key !== "weak" || anyWeak);
  return (
    <table class="cat">
      <caption class="sr">{t.catCaption}</caption>
      <thead>
        <tr>
          {shown.map((c) => (
            <th key={c.label} class={c.cls} scope="col" aria-sort={c.key === sort ? "descending" : undefined}>
              <button title={c.hint} onClick={() => c.key && onSort(c.key)}>
                {c.label}
                {c.key === sort ? (c.key === "order" ? " ↑" : " ↓") : ""}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((d) => {
          const w = weakCount(d);
          const rdy = readyCount(d);
          return (
            <tr key={d.id}>
              <td class="name">
                <a href={`#/d/${encodeURIComponent(d.id)}`}>{shortTitle(d.title)}</a>
                {rdy > 0 && <span class="rdy-s">{fill(t.readyShort, { n: rdy })}</span>}
                <span class="strip-s" aria-hidden="true">
                  <Strip studied={d.studied} cards={d.cards} max={20} />
                </span>
              </td>
              <td class="strip-cell">
                <Strip studied={d.studied} cards={d.cards} max={28} />
              </td>
              <td class="r">
                <span class="num">
                  {d.studied ?? 0}/{d.cards}
                </span>
              </td>
              <td class="r">
                <span class="num">{d.studied ? pct(d.hold) : "–"}</span>
              </td>
              {anyWeak && (
                <td class={`r${w ? " blight" : ""}`}>
                  <span class={`num${w ? "" : " zero"}`}>{w || "–"}</span>
                </td>
              )}
              <td class="r hide-s ready">
                <span class={`num${rdy ? "" : " zero"}`}>{rdy || "–"}</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
