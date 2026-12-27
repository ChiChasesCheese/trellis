import { langTag } from "../context";
import type { IndexDomain, SortKey } from "../contract";
import { shortTitle, sortDomains } from "../catalogue";
import { fill, useT, type Strings } from "../strings";
import { domainHref } from "../router";
import { Strip } from "./Strip";
import "./Rail.css";

const options = (t: Strings): [SortKey, string][] => [
  ["studied", t.sortStudied],
  ["reach", t.sortReach],
  ["cards", t.sortCards],
  ["leaves", t.sortLeaves],
  ["order", t.sortOrder],
];

export function Rail({ domains, current, sort, onSort }: { domains: IndexDomain[]; current: string; sort: SortKey; onSort: (k: SortKey) => void }) {
  const t = useT();
  return (
    <nav class="rail" aria-label={t.railNav}>
      <div class="rail-head">
        <span class="meta">{fill(t.railCount, { n: domains.length })}</span>
        <select class="select" value={sort} aria-label={t.railSort} onChange={(e) => onSort((e.target as HTMLSelectElement).value as SortKey)}>
          {options(t).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <div class="rail-list">
        {sortDomains(domains, sort).map((d) => (
          <a key={d.id} class="dom" href={domainHref(d.id)} aria-current={d.id === current ? "page" : undefined}>
            <span class="n" lang={langTag(d.lang)}>{shortTitle(d.title)}</span>
            <span class="num">
              {d.studied ?? 0}/{d.cards}
            </span>
            <Strip studied={d.studied} cards={d.cards} max={28} />
          </a>
        ))}
      </div>
    </nav>
  );
}
