import { memo } from "preact/compat";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "preact/hooks";
import { langTag } from "../../../context";
import type { Lang } from "../../../contract";
import { ownCards } from "../../../cards";
import type { TNode } from "../../../tree";
import { pick, useL, useLog } from "../../kernel/hooks";
import type { MapProps, World } from "../../kernel/protocol";
import { StopNo } from "../../ui/StopNo";
import { stopKey, stopMarks, stopWords, type StopMarks } from "../../ui/stops";
import { textRect } from "../../ui/textRect";
import { LeafBody } from "./FoldOut";
import { Legend } from "./Legend";
import { noteOf, tally, type LensId } from "./lens";
import { Line, lineOf } from "./Line";
import { Spine } from "./Spine";

/** The plate for thumbs: the same cells in one column. A title stands on its cards, a tap opens it in place, and the whole
 * subject runs down the right edge to slide along. */
export function Phone({ lens, onLens, ...p }: MapProps & { lens: LensId; onLens: (l: LensId) => void }) {
  const { atlas, world, domainId, selected, active, expose, onSubject, onSelect, onRead } = p;
  const l = useL();
  const log = useLog();
  const stops = useMemo(() => stopMarks(log), [log]);
  const box = useRef<HTMLDivElement>(null);
  const at = (id: string) => box.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`) ?? null;
  const most = Math.max(...atlas.index.domains.map((d) => d.cards));
  const domain = atlas.index.domains.find((d) => d.id === domainId) ?? null;

  useEffect(() => {
    expose({
      rectOf: (id, card) => textRect((card && box.current?.querySelector(`[data-card="${CSS.escape(card)}"] > span`)) || at(id)?.querySelector(":scope > span, :scope > b")),
      fit: () => onSubject(null),
      arrow: (dir, pan) => {
        if (pan || dir === "left" || dir === "right") return false;
        const rows = [...(box.current?.querySelectorAll<HTMLElement>("[data-id], [data-card]") ?? [])];
        const i = rows.findIndex((r) => r === document.activeElement);
        rows[Math.max(0, i + (dir === "down" ? 1 : -1))]?.focus();
        return true;
      },
    });
    return () => expose(null);
  }, [expose, onSubject]);

  // the row under the thumb stays there while the one opened before it closes
  const kept = useRef<{ id: string; top: number } | null>(null);
  const tap = useCallback((id: string, el: HTMLElement) => {
    kept.current = { id, top: el.getBoundingClientRect().top };
    choose.current(id);
  }, []);
  const choose = useRef<(id: string) => void>(() => {});
  choose.current = (id) => onSelect(id === selected ? null : id);
  const went = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!active) return;
    const key = `${domainId}/${selected}/${!!world}`;
    if (went.current === key) return;
    went.current = key;
    const k = kept.current;
    kept.current = null;
    const el = selected ? at(selected) : null;
    if (k && box.current) {
      const row = at(k.id);
      if (row) box.current.scrollTop += row.getBoundingClientRect().top - k.top;
    } else if (el) el.scrollIntoView({ block: "center" });
    else if (!selected && box.current) box.current.scrollTop = 0;
    centred.current = !k && el;
  }, [domainId, selected, world, active]);
  // the chosen row stays in the middle when the list gets another height (a bar over it, a turned phone, a style sheet that comes
  // late), until the reader moves the list
  const centred = useRef<HTMLElement | null | false>(null);
  useEffect(() => {
    const list = box.current;
    if (!list || typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(() => centred.current && centred.current.isConnected && centred.current.scrollIntoView({ block: "center" }));
    ro.observe(list);
    const moved = () => (centred.current = null);
    const by = ["pointerdown", "wheel", "keydown"] as const;
    by.forEach((e) => list.addEventListener(e, moved, { passive: true }));
    return () => (ro.disconnect(), by.forEach((e) => list.removeEventListener(e, moved)));
  }, []);

  const detail = useMemo(
    () => (world && selected && world.tree.byId.has(selected) ? <LeafBody atlas={atlas} world={world} node={world.tree.byId.get(selected)!} onSelect={onSelect} onRead={onRead} /> : null),
    [atlas, world, selected, onSelect, onRead],
  );
  return (
    <div class="shelves shelves--phone">
      <div class="shelves-list" ref={box}>
        <div class="shelves-ask">
          <Legend atlas={atlas} lens={lens} onLens={onLens} about={domain} />
        </div>
        {domainId ? (
          <>
            <h1 lang={langTag(domain?.lang ?? "zh")}>{domain?.title}</h1>
            {!world && <p class="shelves-dim" aria-busy="true">{l("正在打开…", "Opening…")}</p>}
            {world?.tree.roots.map((n) => (
              <Branch key={n.id} n={n} domain={world.id} stops={stops} names={world.names} lens={lens} ui={atlas.lang} lang={langTag(world.doc.lang)} selected={selected && isIn(n, selected) ? selected : null} detail={selected && isIn(n, selected) ? detail : null} onTap={tap} />
            ))}
          </>
        ) : (
          <ul class="shelves-subjects">
            {atlas.index.domains.map((d) => (
              <li key={d.id}>
                <button data-id={d.id} onClick={() => onSubject(d.id)}>
                  <b lang={langTag(d.lang)}>{d.title}</b>
                  <span>{pick(tally(lens, d), atlas.lang)}</span>
                  <Line wide marks={share(d, most, lens === "studied")} mark="leaf" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {world && <Spine tree={world.tree} lens={lens} skin={atlas.skin} list={box} lang={atlas.lang} />}
    </div>
  );
}

/** A subject's length and studied share: here the marks are a measure, not single cards. */
function share(d: { cards: number; studied: number | null }, most: number, filled: boolean): boolean[] {
  const n = Math.max(8, Math.round((d.cards / most) ** 0.5 * 60));
  const on = filled && d.studied ? Math.max(1, Math.round((d.studied / d.cards) * n)) : 0;
  return Array.from({ length: n }, (_, i) => i < on);
}
const isIn = (n: TNode, id: string): boolean => n.id === id || n.kids.some((k) => isIn(k, id));

interface BranchProps {
  n: TNode;
  domain: string;
  stops: StopMarks;
  names: World["names"];
  lens: LensId;
  /** the interface's language, not the cards' */
  ui: Lang;
  lang: string;
  selected: string | null;
  detail: preact.ComponentChildren;
  onTap: (id: string, el: HTMLElement) => void;
}
const Branch = memo(function Branch({ n, domain, stops, names, lens, ui, lang, selected, detail, onTap }: BranchProps) {
  const row = (x: TNode): preact.ComponentChildren => {
    const open = x.id === selected;
    const stop = stops.get(stopKey(domain, x.id));
    const note = noteOf(lens, x, ui);
    const Tag = x.kids.length ? (x.level === 0 ? "h2" : "h3") : "div";
    return (
      <li key={x.id} class={open ? "is-open" : undefined}>
        <Tag class="shelves-row">
          <button data-id={x.id} aria-expanded={open} onClick={(e) => onTap(x.id, e.currentTarget)}>
            <span>{x.title}</span>
            {(note || stop) && <em>{note} {stop && <><StopNo of={stop} /><span class="sr">{stopWords(stop, ui)}</span></>}</em>}
            {ownCards(x) > 0 ? <Line {...lineOf(lens, x, names(x.id))} /> : !x.kids.length && <i class="shelves-bare" />}
          </button>
        </Tag>
        {open && <div class="shelves-body">{detail}</div>}
        {x.kids.length > 0 && <ul>{x.kids.map(row)}</ul>}
      </li>
    );
  };
  return (
    <ul class="shelves-branch" lang={lang} data-branch={n.id} style={{ containIntrinsicSize: `auto ${52 * count(n)}px` }}>
      {row(n)}
    </ul>
  );
});
const count = (n: TNode): number => 1 + n.kids.reduce((s, k) => s + count(k), 0);
