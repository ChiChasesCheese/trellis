import { langTag } from "../../../context";
import type { DomainDoc } from "../../../contract";
import { useL } from "../../kernel/hooks";
import type { Log, Talk } from "../../kernel/journal";
import type { HomeProps } from "../../kernel/protocol";
import { Heat } from "./Heat";
import { ago, length } from "./words";

const SHOWN = 4;

/** What you said lately and what you put aside. Your own words first: they are what the next explanation is compared with. */
export function Kept({ atlas, href, log, docs, now }: HomeProps & { log: Log; docs: DomainDoc[]; now: number }) {
  const l = useL();
  const subject = (id: string) => atlas.index.domains.find((d) => d.id === id);
  const titleOf = (t: Talk) => log.recent.find((r) => r.node === t.node && r.domain === t.domain)?.title ?? docs.find((d) => d.id === t.domain)?.nodes.find((n) => n.id === t.node)?.title;
  const talks = log.talks.slice(-SHOWN).reverse();
  const marks = Object.entries(log.marks).sort(([, a], [, b]) => b.at - a.at).slice(0, SHOWN);
  return (
    <aside class="desk-kept">
      <h2>{l("最近讲过的", "Explained lately")}</h2>
      {talks.length ? (
        <ul>
          {talks.map((t) => (
            <li key={t.at}>
              <a lang={langTag(subject(t.domain)?.lang)} href={href({ do: "read", domain: t.domain, node: t.node })}>{titleOf(t) ?? l(`${subject(t.domain)?.title ?? t.domain}里的一组`, `A leaf of ${subject(t.domain)?.title ?? t.domain}`)}</a>
              <p>{ago(l, t.at, now)}{l(`，讲了 ${length(l, t.ms)}，`, `, ${length(l, t.ms)}, `)}{t.missed.length ? l(`${t.missed.length} 张没讲上来`, `${t.missed.length} did not come back`) : l("都讲上来了", "all of it came back")}</p>
              {t.text && <blockquote>{t.text}</blockquote>}
            </li>
          ))}
        </ul>
      ) : (
        <p>{l("读完一组，不看卡片讲一遍，会记在这里。", "Read a leaf, then say it back without the cards. It is kept here.")}</p>
      )}
      {marks.length > 0 && (
        <>
          <h2>{l("收藏的卡", "Bookmarked")}</h2>
          <ul>
            {marks.map(([card, m]) => (
              <li key={card}>
                <a lang={langTag(subject(m.domain)?.lang)} href={href({ do: "read", domain: m.domain, node: m.node, card })}>{m.label}</a>
              </li>
            ))}
          </ul>
        </>
      )}
      <Heat daily={atlas.daily.daily} end={atlas.daily.date} />
    </aside>
  );
}
