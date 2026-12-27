import { readProfile } from "../../../contract";
import { useL } from "../../kernel/hooks";
import type { HomeProps } from "../../kernel/protocol";
import { firstSentence } from "./choose";

/** The owner's words about how it works, and who to ask. A first visit has read the opening sentence at the top already. */
export function Colophon({ atlas, href, fresh }: HomeProps & { fresh: boolean }) {
  const l = useL();
  const p = readProfile(atlas.site, atlas.lang, atlas.external);
  const text = fresh && !atlas.site.tagline ? firstSentence(p.about ?? "")[1] : p.about;
  return (
    <footer class="desk-foot">
      {text && <p>{text}</p>}
      <ul>
        {p.author && <li>{p.author.href ? <a href={p.author.href}>{p.author.name}</a> : p.author.name}</li>}
        {p.links.map((x) => <li key={x.href}><a href={x.href}>{x.label}</a></li>)}
        <li><a href={href({ do: "making" })}>{l("怎么做出来的", "How it is made")}</a></li>
      </ul>
    </footer>
  );
}
