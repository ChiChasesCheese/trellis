import { useEffect, useMemo, useRef } from "preact/hooks";
import { renderDiagrams } from "../../diagrams";
import { renderCard } from "../../sanitize";
import { getStrings } from "../../strings";
import { langTag } from "../../context";
import type { Atlas } from "../kernel/protocol";
import { layered } from "./CardTextLayers";
import "./CardText.css";

/** A card's question or answer as sanitised HTML, its diagrams drawn once it is `shown`. The only place that sets HTML. */
export function CardText({ atlas, id, text, contentLang, shown = true, class: cls = "" }: { atlas: Atlas; id: string; text: string; contentLang: string; shown?: boolean; class?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const html = useMemo(() => layered(renderCard(text, { external: atlas.external })), [text, atlas.external]);
  useEffect(() => {
    if (shown && ref.current) void renderDiagrams(ref.current, id, atlas.skin, getStrings(atlas.lang));
  }, [html, shown, atlas.skin, atlas.lang, id]);
  return <div ref={ref} class={`ct ${cls}`} lang={langTag(contentLang)} dangerouslySetInnerHTML={{ __html: html }} />;
}
