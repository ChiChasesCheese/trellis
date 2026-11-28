import type { IndexDomain, SortKey } from "../contract";
import { shortTitle, sortDomains } from "../catalogue";
import { Strip } from "./Strip";
import "./Rail.css";

const OPTIONS: [SortKey, string][] = [
  ["studied", "学过张数"],
  ["reach", "学过比例"],
  ["cards", "卡片总数"],
  ["leaves", "叶子数"],
  ["order", "默认顺序"],
];

export function Rail({ domains, current, sort, onSort }: { domains: IndexDomain[]; current: string; sort: SortKey; onSort: (k: SortKey) => void }) {
  return (
    <nav class="rail" aria-label="领域">
      <div class="rail-head">
        <span class="meta">{domains.length} 个领域</span>
        <select class="select" value={sort} aria-label="领域排序" onChange={(e) => onSort((e.target as HTMLSelectElement).value as SortKey)}>
          {OPTIONS.map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <div class="rail-list">
        {sortDomains(domains, sort).map((d) => (
          <a key={d.id} class="dom" href={`#/d/${encodeURIComponent(d.id)}`} aria-current={d.id === current ? "page" : undefined}>
            <span class="n">{shortTitle(d.title)}</span>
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
