import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { langTag } from "../../../context";
import { pick, useCommands, useKernel, useL } from "../../kernel/hooks";
import type { MapProps } from "../../kernel/protocol";
import { Key } from "../../ui/Key";
import { FoldOut } from "./FoldOut";
import { listen } from "./gestures";
import { Legend } from "./Legend";
import { tally, type LensId } from "./lens";
import { cellAt, blockAt } from "./levels";
import { toSheet } from "./camera";
import { COL, layPlate, shortTitle } from "./plate";
import { Stage } from "./stage";
import { Branches, optionId, Subjects } from "./Tree";
import { besides, walk, type Dir } from "./useNav";
import { near, usePilot } from "./usePilot";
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
  const stage = useRef<Stage | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [close, setClose] = useState(false);
  const [sized, setSized] = useState(0);
  const [tallSheet, setTall] = useState(() => innerWidth < innerHeight);
  const { domains } = atlas.index;
  const index = useMemo(() => new Map(domains.map((d) => [d.id, d])), [domains]);
  const plate = useMemo(() => layPlate(domains, tallSheet ? 0.85 : 1.75), [domains, tallSheet]);
  const sheets = useSubjects(loader, domains, plate, world, domainId, active);
  const sheet = domainId ? sheets.get(domainId) : undefined;
  const cell = selected ? sheet?.byId.get(selected) : undefined;
  const opened = close && !!cell && !!world;

  const text = useMemo(
    () => ({
      langOf: (id: string) => langTag(index.get(id)?.lang ?? "zh"),
      subject: (id: string) => {
        const d = index.get(id)!;
        const short = shortTitle(d.title);
        return { title: id === domainId ? d.title : short, note: pick(tally(lens, d), atlas.lang), lang: d.lang };
      },
    }),
    [index, domainId, lens, atlas.lang],
  );
  const scene = { plate, sheets, index, open: domainId, names: world?.names ?? NO_NAMES, lens, selected, cursor: domainId ? null : cursor };

  // the stage lives as long as its canvas
  useLayoutEffect(() => {
    const s = new Stage(canvas.current!, words.current!, { ...scene, hover: null }, text);
    stage.current = s;
    s.measure();
    const box = canvas.current!;
    const ro = new ResizeObserver(() => {
      if (!s.measure()) return;
      setTall(s.size.w < s.size.h);
      setSized((n) => n + 1);
    });
    ro.observe(box);
    setSized((n) => n + 1);
    return () => (ro.disconnect(), s.dispose(), (stage.current = null));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (active) stage.current?.set(scene, text);
  });
  useEffect(() => void (active ? stage.current?.recolour() : stage.current?.sleep()), [active, atlas.skin]);
  useEffect(() => {
    // labels measured with a fallback face are measured again
    void document.fonts?.ready.then(() => stage.current?.ask());
  }, []);

  const pilot = usePilot(stage, { domainId, selected, active, onSelect, onSubject, onRead, plate, sheets, still: atlas.still, sized });

  // the opened leaf hangs from its cell and moves with it
  useLayoutEffect(() => {
    const s = stage.current;
    if (!s) return;
    const follow = () => {
      setClose(near(s.view.k));
      const r = domainId && selected ? s.rect(domainId, selected) : null;
      const el = fold.current;
      if (!el || !r) return;
      el.style.transform = `translate(${Math.round(r.x)}px,${Math.round(r.y + r.h)}px)`;
      el.style.width = `${Math.round(r.w)}px`;
      el.style.maxHeight = `${Math.max(120, Math.round(s.size.h - Math.max(0, r.y + r.h) - 12))}px`;
    };
    s.onView = follow;
    follow();
  }, [domainId, selected, opened]);

  useEffect(() => {
    const el = tree.current!;
    return listen(el, {
      move: pilot.push,
      zoom: pilot.zoomBy,
      rest: pilot.settle,
      tap: (x, y) => (el.focus({ preventScroll: true }), pilot.pick(x, y)),
      hover: (x, y) => {
        const s = stage.current!;
        const at = toSheet(s.view, x, y);
        const { sheets } = live.current;
        const b = s.view.k < 4.5 ? null : blockAt(plate, at.x, at.y);
        const c = b && sheets.get(b.id) ? cellAt(sheets.get(b.id)!, at.x, at.y) : null;
        el.style.cursor = c || (s.view.k < 6 && blockAt(plate, at.x, at.y)) ? "pointer" : "";
        const id = c?.n.id ?? null;
        if (id === (live.current.hover ?? null)) return;
        live.current.hover = id;
        s.set({ hover: b && id ? { domain: b.id, id } : null });
      },
      leave: () => ((live.current.hover = null), stage.current?.set({ hover: null })),
    });
  }, [pilot, plate]);
  const live = useRef<{ sheets: typeof sheets; hover: string | null }>({ sheets, hover: null });
  live.current.sheets = sheets;

  // coming back from a card: the keyboard is on the map again
  const slept = useRef(false);
  useEffect(() => {
    if (!active) return void (slept.current = true);
    if (slept.current && (!document.activeElement || document.activeElement === document.body)) tree.current?.focus({ preventScroll: true });
  }, [active]);

  const arrow = useCallback(
    (dir: Dir, pan: boolean): boolean => {
      if (pan) {
        const by = 140;
        pilot.push(dir === "left" ? by : dir === "right" ? -by : 0, dir === "up" ? by : dir === "down" ? -by : 0);
        return true;
      }
      const cards = [...(fold.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
      const on = cards.findIndex((b) => b === document.activeElement);
      if (on >= 0) {
        if (dir === "left") tree.current?.focus({ preventScroll: true });
        else if (dir !== "right") cards[on + (dir === "down" ? 1 : -1)]?.focus();
        return true;
      }
      tree.current?.focus({ preventScroll: true });
      if (!domainId) return setCursor((c) => besides(plate, c, dir)?.id ?? c), true;
      const go = sheet && walk(sheet, selected, dir, opened);
      if (!go) return true;
      if ("open" in go) pilot.open(go.open);
      else if ("close" in go) pilot.step(-1);
      else if ("enter" in go) fold.current?.querySelector<HTMLButtonElement>("[data-card]")?.focus();
      else if (go.node === null && !selected) onSubject(null);
      else onSelect(go.node);
      return true;
    },
    [pilot, domainId, plate, sheet, selected, opened, onSelect, onSubject],
  );
  useEffect(() => {
    if (domainId) setCursor(domainId);
  }, [domainId]);

  const picked = useRef<string | null>(null);
  useLayoutEffect(() => {
    expose({
      arrow,
      zoom: pilot.step,
      fit: pilot.fit,
      rectOf: (id) => {
        const s = stage.current;
        const at = canvas.current?.getBoundingClientRect();
        if (!s || !at) return null;
        const row = id === selected && picked.current ? fold.current?.querySelector(`[data-card="${CSS.escape(picked.current)}"]`) : null;
        if (row) return row.getBoundingClientRect();
        if (!domainId) {
          const b = plate.byId.get(id);
          return b ? new DOMRect(at.x + (b.x - s.view.x) * s.view.k, at.y + (b.y - s.view.y) * s.view.k, b.cols * COL * s.view.k, b.rows * s.view.k) : null;
        }
        const r = s.rect(domainId, id);
        return r && r.x < s.size.w && r.y < s.size.h && r.x + r.w > 0 && r.y + r.h > 0 ? new DOMRect(at.x + r.x, at.y + r.y, r.w, r.h) : null;
      },
    });
    return () => expose(null);
  }, [expose, arrow, pilot, domainId, plate, selected]);

  useCommands(
    () => [{ id: "shelves-enter", group: "map", name: { zh: "打开这个学科", en: "Open this subject" }, keys: ["enter"], when: (q) => q.at === "map" && !q.domain && !!cursor, run: () => onSubject(cursor) }],
    [cursor, onSubject],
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
            {sheet ? <Branches sheet={sheet} selected={selected} opened={opened} lang={atlas.lang} contentLang={index.get(sheet.id)?.lang ?? "zh"} /> : <Subjects plate={plate} index={index} cursor={cursor} lang={atlas.lang} />}
          </div>
        </div>
        {opened && (
          <FoldOut
            box={fold}
            atlas={atlas}
            world={world}
            node={world.tree.byId.get(selected!) ?? cell.n}
            onSelect={pilot.open}
            onRead={(n, c) => ((picked.current = c ?? null), onRead(n, c))}
          />
        )}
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
