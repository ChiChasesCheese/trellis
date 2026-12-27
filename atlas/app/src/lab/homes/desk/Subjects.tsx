import type { CSSProperties } from "preact";
import { langTag } from "../../../context";
import type { IndexDomain } from "../../../contract";
import { useL } from "../../kernel/hooks";
import type { HomeProps } from "../../kernel/protocol";
import { shelve } from "./choose";

const glossed = (title: string) => title.split(/(（[^（）]*）)/).map((x, i) => (i % 2 ? <span class="desk-gloss" key={i}>{x}</span> : x));

/** Every subject. The line under a name is its progress, so the list needs no second graphic. */
export function Subjects({ atlas, href }: HomeProps) {
  const l = useL();
  const { domains } = atlas.index;
  const { going, waiting } = shelve(domains);
  const n = (x: number) => x.toLocaleString("en-US");
  const sum = (of: (d: IndexDomain) => number) => domains.reduce((s, d) => s + of(d), 0);
  const cards = sum((d) => d.cards);
  const studied = sum((d) => d.studied ?? 0);
  const row = (d: IndexDomain) => (
    <li key={d.id}>
      <a href={href({ do: "map", domain: d.id })} style={{ "--p": d.cards ? (d.studied ?? 0) / d.cards : 0 } as CSSProperties} class={d.studied ? "is-going" : undefined}>
        <span lang={langTag(d.lang)}>{glossed(d.title)}</span>
        <small>{d.studied ? <><span class="sr">{l("学过 ", "studied ")}</span>{n(d.studied)} / {n(d.cards)}</> : l(`${n(d.cards)} 张`, `${n(d.cards)} cards`)}</small>
      </a>
    </li>
  );
  return (
    <section class="desk-all" aria-labelledby="desk-all-h">
      <header>
        <h2 id="desk-all-h">{l("所有学科", "All subjects")}</h2>
        <p>{l(`${domains.length} 个学科，${n(cards)} 张卡，学过 ${n(studied)} 张。`, `${domains.length} subjects, ${n(cards)} cards, ${n(studied)} studied.`)}</p>
      </header>
      {going.length > 0 && <ul>{going.map(row)}</ul>}
      {waiting.length > 0 && <><h3>{l("还没开始", "Not started")}</h3><ul>{waiting.map(row)}</ul></>}
    </section>
  );
}
