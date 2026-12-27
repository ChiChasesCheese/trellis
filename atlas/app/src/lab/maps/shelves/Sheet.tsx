import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { langTag } from "../../../context";
import type { TNode } from "../../../tree";
import { pick, useCommands, useKernel, useL, useLog } from "../../kernel/hooks";
import type { MapProps } from "../../kernel/protocol";
import { around } from "../../kernel/trail";
import { Key } from "../../ui/Key";
import { useZoomHint } from "../../ui/ZoomHint";
import { stopKey, stopMarks, stopWords } from "../../ui/stops";
import "../../ui/StopNo.css";
import { FoldOut } from "./FoldOut";
import { Legend } from "./Legend";
import { noteOf, tally, type LensId } from "./lens";
import { FOLD, TITLES } from "./levels";
import { layPlate, shortTitle } from "./plate";
import { aboutPlace } from "./about";
import { Branches, optionId, Subjects } from "./Tree";
import { useHandle } from "./useHandle";
import { holds, usePilot } from "./usePilot";
import { usePointer, useStage } from "./useStage";
import { useSubjects } from "./useSubjects";

const NO_NAMES = () => null;

/** The plate on a wide screen: one canvas, one pool of words, one tree for the keyboard. */
export function Sheet({ lens, onLens, ...p }: MapProps & { lens: LensId; onLens: (l: LensId) => void }) {
  const { atlas, world, domainId, selected, active, expose, onRead, onSelect, onSubject } = p;
  const l = useL();
  const { loader } = useKernel();
  const canvas = useRef<HTMLCanvasElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const tree = useRef<HTMLDivElement>(null);
  const fold = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  // what hangs from the chosen leaf opens and closes when asked, whatever the scale; a link to a leaf asks for it
  const [details, setOpened] = useState(!!selected);
  const [tallSheet, setTall] = useState(() => innerWidth < innerHeight);
  const { domains } = atlas.index;
  const index = useMemo(() => new Map(domains.map((d) => [d.id, d])), [domains]);
  const plate = useMemo(() => layPlate(domains, tallSheet ? 0.85 : 1.75), [domains, tallSheet]);
  const sheets = useSubjects(loader, domains, plate, world, domainId, active);
  const sheet = domainId ? sheets.get(domainId) : undefined;
  const cell = selected ? sheet?.byId.get(selected) : undefined;
  const opened = details && !!cell && !!world && holds(cell);
  useEffect(() => void (selected || setOpened(false)), [selected]);

  const log = useLog();
  const stops = useMemo(() => stopMarks(log), [log]);
  const text = useMemo(
    () => ({
      about: (domain: string, id: string | null) => {
        const said = aboutPlace(index.get(domain)!, id ? (sheets.get(domain) ?? null) : null, id, !domainId, atlas.lang);
        const stop = id ? stops.get(stopKey(domain, id)) : undefined;
        return stop ? [...said, stopWords(stop, atlas.lang)] : said;
      },
      stops: [...stops].map(([key, m]) => ({ ...m, domain: key.slice(0, key.indexOf("/")), node: key.slice(key.indexOf("/") + 1) })),
      note: (n: TNode) => noteOf(lens, n, atlas.lang),
      langOf: (id: string) => langTag(index.get(id)?.lang ?? "zh"),
      subject: (id: string) => {
        const d = index.get(id)!;
        const short = shortTitle(d.title);
        return { title: id === domainId ? d.title : short, note: pick(tally(lens, d), atlas.lang), lang: d.lang };
      },
    }),
    [index, sheets, domainId, lens, atlas.lang, stops],
  );
  const scene = { plate, sheets, index, open: domainId, names: world?.names ?? NO_NAMES, lens, selected, cursor: domainId ? null : cursor, opened };

  const { stage, sized } = useStage(canvas, words, scene, text, active, atlas.skin, setTall);
  const pilot = usePilot(stage, { domainId, selected, active, onSelect, onSubject, onRead, plate, sheets, still: atlas.still, sized, opened: details, setOpened });
  const { hint, stuck, zoomed } = useZoomHint();

  // the opened leaf hangs from its cell and moves with it
  useLayoutEffect(() => {
    const s = stage.current;
    if (!s) return;
    const follow = () => {
      const r = domainId && selected ? s.rect(domainId, selected) : null;
      const el = fold.current;
      if (!el || !r) return;
      const w = Math.max(FOLD, r.w);
      // wider than its column, it leans back rather than off the stage
      const x = Math.min(r.x, Math.max(s.size.w - w - 8, r.x + r.w - w));
      el.style.transform = `translate(${Math.round(x)}px,${Math.round(r.y + r.h)}px)`;
      el.style.width = `${Math.round(w)}px`;
      el.classList.toggle("is-far", s.view.k < TITLES);
      el.style.maxHeight = `${Math.max(120, Math.round(s.size.h - Math.max(0, r.y + r.h) - 28))}px`;
    };
    s.onView = follow;
    follow();
  }, [domainId, selected, opened]);

  usePointer(tree, fold, stage, pilot, { plate, sheets }, useMemo(() => ({ stuck, zoomed }), [stuck, zoomed]));

  // coming back from a card: the keyboard is on the map again
  const slept = useRef(false);
  useEffect(() => {
    if (!active) return void (slept.current = true);
    if (slept.current && (!document.activeElement || document.activeElement === document.body)) tree.current?.focus({ preventScroll: true });
  }, [active]);

  useHandle(stage, tree, fold, pilot, { world, domainId, selected, onSelect, onSubject, expose, plate, sheet, opened, setOpened, setCursor });
  useEffect(() => {
    if (domainId) setCursor(domainId);
  }, [domainId]);

  useCommands(
    () => [{ id: "shelves-enter", group: "map", name: { zh: "打开这个学科", en: "Open this subject" }, keys: ["enter"], when: (q) => q.at === "map" && !q.domain && !!cursor, run: () => onSubject(cursor) }],
    [cursor, onSubject],
  );

  useCommands(
    () => [{ id: "shelves-close", group: "map", name: { zh: "收起这一组", en: "Close these details" }, keys: ["escape"], quiet: true, when: (q) => q.at === "map" && opened, run: () => setOpened(false) }],
    [opened],
  );

  const current = domainId ? selected : cursor;
  return (
    <div class="shelves">
      <div class="shelves-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div class="shelves-words" ref={words} aria-hidden="true" />
        <div
          class="shelves-tree"
          ref={tree}
          tabIndex={0}
          role={domainId ? "tree" : "listbox"}
          aria-label={world?.title ?? l("所有学科", "All subjects")}
          aria-activedescendant={current ? optionId(current) : undefined}
          onClick={(e) => {
            // a screen reader's click lands on the item itself
            const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-node],[data-domain]") : null;
            if (el?.dataset.node) pilot.open(el.dataset.node);
            else if (el?.dataset.domain) onSubject(el.dataset.domain);
          }}
        >
          <div class="sr" role="presentation">
            {sheet ? <Branches sheet={sheet} selected={selected} opened={opened} stops={stops} lang={atlas.lang} contentLang={index.get(sheet.id)?.lang ?? "zh"} /> : <Subjects plate={plate} index={index} cursor={cursor} lang={atlas.lang} />}
          </div>
        </div>
        {opened && (
          <FoldOut
            box={fold}
            atlas={atlas}
            world={world}
            node={world.tree.byId.get(selected!) ?? cell.n}
            next={around(world.trail, selected!).next}
            onSelect={pilot.open}
            onRead={onRead}
          />
        )}
        {hint}
      </div>
      <div class="shelves-foot">
        <Legend atlas={atlas} lens={lens} onLens={onLens} about={domainId ? (index.get(domainId) ?? null) : null} />
        <div class="shelves-zoom">
          <button class="btn" onClick={() => pilot.step(-1)} aria-label={l("缩小", "Zoom out")}>−</button>
          <button class="btn" onClick={() => pilot.step(1)} aria-label={l("放大", "Zoom in")}>+</button>
          <button class="btn" onClick={pilot.fit}>{l("全图", "Whole map")}<Key of="0" /></button>
        </div>
      </div>
    </div>
  );
}
