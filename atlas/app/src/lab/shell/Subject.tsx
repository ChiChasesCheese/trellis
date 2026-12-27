import { langTag } from "../../context";
import { useL, useLog } from "../kernel/hooks";
import { hrefOf } from "../kernel/place";
import type { Atlas, World } from "../kernel/protocol";

/** The subject one is in: its name leads to its map, the arrow to any other subject (the browser's own list, so a phone
 * and a screen reader have theirs). */
export function Subject({ atlas, id, world }: { atlas: Atlas; id: string; world: World | null }) {
  const l = useL();
  const log = useLog();
  const all = atlas.index.domains;
  const it = all.find((d) => d.id === id);
  if (!it) return null;
  const lately = [...new Set(log.recent.map((r) => r.domain))].filter((d) => d !== id).slice(0, 4).flatMap((d) => all.find((x) => x.id === d) ?? []);
  const go = (d: string) => (location.hash = hrefOf({ at: "map", domain: d, node: null }));
  const option = (d: (typeof all)[number]) => <option key={d.id} value={d.id} lang={langTag(d.lang)}>{d.title}</option>;
  return (
    <span class="subject">
      <a lang={langTag(it.lang)} title={it.title} href={hrefOf({ at: "map", domain: id, node: null })}>{world?.title ?? it.title}</a>
      <label title={l("换一个学科", "Change the subject")}>
        <select aria-label={l("换一个学科", "Change the subject")} value={id} onChange={(e) => go(e.currentTarget.value)}>
          {lately.length > 0 && <optgroup label={l("最近看过", "Lately")}>{lately.map(option)}</optgroup>}
          <optgroup label={l("全部学科", "All subjects")}>{all.filter((d) => !lately.includes(d)).map(option)}</optgroup>
        </select>
      </label>
    </span>
  );
}
