import type { IndexDomain, SortKey } from "../contract";
import { readyCount, shortTitle, sortDomains, weakCount } from "../catalogue";
import { pct } from "../strip";
import { Strip } from "./Strip";
import "./CatalogueTable.css";

interface Col {
  key: SortKey | null;
  label: string;
  cls?: string;
}
const COLS: Col[] = [
  { key: "order", label: "领域" },
  { key: "reach", label: "学过", cls: "strip-cell" },
  { key: "studied", label: "学过 / 卡片", cls: "r" },
  { key: "hold", label: "记得住", cls: "r" },
  { key: "weak", label: "弱项", cls: "r" },
  { key: "ready", label: "可开始", cls: "r hide-s" },
];

export function CatalogueTable({ domains, sort, onSort }: { domains: IndexDomain[]; sort: SortKey; onSort: (k: SortKey) => void }) {
  const rows = sortDomains(domains, sort);
  return (
    <table class="cat">
      <caption class="sr">领域目录，点列名排序</caption>
      <thead>
        <tr>
          {COLS.map((c) => (
            <th key={c.label} class={c.cls} scope="col" aria-sort={c.key === sort ? "descending" : undefined}>
              <button onClick={() => c.key && onSort(c.key)}>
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
              <td class={`r${w ? " blight" : ""}`}>
                <span class={`num${w ? "" : " zero"}`}>{w || "–"}</span>
              </td>
              <td class="r hide-s">
                <span class={`num${rdy ? "" : " zero"}`}>{rdy || "–"}</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
