import { useContentLang } from "../context";
import { hrefFor } from "../router";
import { fill, useT } from "../strings";

export type View = "map" | "table";
const DEPTHS = [2, 3, 4, 99];

interface Props {
  domainId: string;
  title: string;
  /** the heading is what a route change lands on when no node or card is chosen */
  isHeading: boolean;
  view: View;
  onView: (v: View) => void;
  depth: number;
  onDepth: (d: number) => void;
  /** the site's own default, offered even when it is not one of the usual depths */
  defaultDepth: number;
  cardLevel: boolean;
  onCardLevel: (on: boolean) => void;
}

/** The one line over the stage: title, view, depth, cards, slides. */
export function DomainToolbar({ domainId, title, isHeading, view, onView, depth, onDepth, defaultDepth, cardLevel, onCardLevel }: Props) {
  const t = useT();
  const depths = DEPTHS.includes(defaultDepth) ? DEPTHS : [...DEPTHS, defaultDepth].sort((a, b) => a - b);
  return (
    <div class="bar">
      <h1 lang={useContentLang()} data-heading={isHeading ? true : undefined}>{title}</h1>
      <div class="seg" role="group" aria-label={t.viewLabel}>
        <button aria-pressed={view === "map"} onClick={() => onView("map")}>{t.viewMap}</button>
        <button aria-pressed={view === "table"} onClick={() => onView("table")}>{t.viewTable}</button>
      </div>
      <label class="depth">
        {t.depthLabel}
        <select class="select" value={depth} onChange={(e) => onDepth(Number((e.target as HTMLSelectElement).value))}>
          {depths.map((v) => (
            <option key={v} value={v}>{v === 99 ? t.depthAll : fill(t.depthN, { n: v })}</option>
          ))}
        </select>
      </label>
      <button class="btn btn--toggle" aria-pressed={cardLevel} title={t.cardLevelHint} onClick={() => onCardLevel(!cardLevel)}>
        {t.cardLevel}
      </button>
      <a class="btn btn--link wide-only" href={hrefFor({ name: "present", id: domainId })}>{t.present}</a>
    </div>
  );
}
