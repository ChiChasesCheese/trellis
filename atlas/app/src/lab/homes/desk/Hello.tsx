import { langTag } from "../../../context";
import { readProfile, type DomainDoc } from "../../../contract";
import { ownCards } from "../../../cards";
import { Title } from "../../ui/Title";
import { useL } from "../../kernel/hooks";
import type { HomeProps } from "../../kernel/protocol";
import { Heat } from "./Heat";
import { firstSentence, sampleLeaf } from "./choose";

/** For someone who has never been here: what it is, in the owner's words. The route follows at once. */
export function Hello({ atlas }: HomeProps) {
  const { about } = readProfile(atlas.site, atlas.lang, atlas.external);
  const [first] = firstSentence(about ?? "");
  return (
    <header class="desk-hello">
      <h1>{atlas.site.title}</h1>
      <p class="desk-lead">{atlas.site.tagline ?? first}</p>
    </header>
  );
}

/** Three real places to look at, for those who would rather not begin with a route. */
export function Try({ atlas, href, doc }: HomeProps & { doc: DomainDoc | undefined }) {
  const l = useL();
  const leaf = doc && sampleLeaf(doc);
  return (
    <nav class="desk-kept desk-try" aria-label={l("先看看", "Look around")}>
      <h2>{l("先看看", "Look around")}</h2>
      <ul>
        {doc && leaf && (
          <li>
            <h3><a href={href({ do: "read", domain: doc.id, node: leaf.id })}>{l("读一组卡片", "Read one leaf")}</a></h3>
            <p>{l("把一个主题的几张卡连成一章：", "The cards of one topic, set as a chapter: ")}<span lang={langTag(doc.lang)}><Title of={leaf.title} /></span>{l(`，${ownCards(leaf)} 张。`, `, ${ownCards(leaf)} cards.`)}</p>
          </li>
        )}
        {doc && (
          <li>
            <h3><a href={href({ do: "map", domain: doc.id })}>{l("看一个学科的地图", "See the map of a subject")}</a></h3>
            <p><span lang={langTag(doc.lang)}>{doc.title}</span>{l(`，${doc.nodes.length} 个主题，看得出哪些学过、谁先谁后。`, `: ${doc.nodes.length} topics, which are studied and what comes before what.`)}</p>
          </li>
        )}
        <li>
          <h3><a href={href({ do: "making" })}>{l("看它是怎么做出来的", "See how it is made")}</a></h3>
          <p>{l("数据从哪里来，代码怎么分工。", "Where the data comes from and how the code is divided.")}</p>
        </li>
      </ul>
      <Heat daily={atlas.daily.daily} end={atlas.daily.date} />
    </nav>
  );
}
