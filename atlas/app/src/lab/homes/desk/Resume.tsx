import { langTag } from "../../../context";
import type { DomainDoc } from "../../../contract";
import { summaryOf } from "../../../tree";
import { useCommands, useL } from "../../kernel/hooks";
import type { Log } from "../../kernel/journal";
import type { HomeProps } from "../../kernel/protocol";
import { Title } from "../../ui/Title";
import { Key } from "../../ui/Key";
import { ago } from "./words";

/** Cards read since the last visit to a leaf are that leaf's; the newest of them is where the reader stopped. */
export function lastCard(log: Log): string | null {
  const from = log.recent[0]?.at ?? Infinity;
  const read = Object.entries(log.read).filter(([, at]) => at >= from);
  return read.sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

/** Exactly where you stopped, one key away. */
export function Resume({ atlas, go, href, log, docs, now }: HomeProps & { log: Log; docs: DomainDoc[]; now: number }) {
  const l = useL();
  const last = log.recent[0];
  const to = last && ({ do: "read", domain: last.domain, node: last.node, card: lastCard(log) } as const);
  useCommands(() => (to ? [{ id: "desk-resume", group: "go", name: { zh: "接着上次读", en: "Pick up where you stopped" }, keys: ["r"], when: (p) => p.at === "home", run: () => go(to) }] : []), [log, go]);
  if (!last || !to) return <h1 class="desk-plain">{atlas.site.title}</h1>;
  const subject = atlas.index.domains.find((d) => d.id === last.domain);
  const node = docs.find((d) => d.id === last.domain)?.nodes.find((n) => n.id === last.node);
  const about = node && summaryOf(node);
  const lang = langTag(subject?.lang);
  return (
    <section class="desk-resume">
      <p class="desk-when">{l("上次停在", "You stopped at")} <a lang={lang} href={href({ do: "map", domain: last.domain, node: last.node })}>{subject?.title ?? last.domain}</a>{l("，", ", ")}{ago(l, last.at, now)}</p>
      <h1 lang={lang}><a href={href(to)}><Title of={last.title} /></a></h1>
      {about && <p class="desk-about" lang={lang}>{about}</p>}
      <button class="btn desk-main" onClick={() => go(to)}>{l("接着读", "Read on")}<Key of="r" /></button>
    </section>
  );
}
