import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { ownCards } from "../../../cards";
import { useL } from "../../kernel/hooks";
import type { MapProps } from "../../kernel/protocol";
import { Key } from "../../ui/Key";
import { textRect } from "../../ui/textRect";
import { layMind, type Placed } from "./layout";
import { measurer } from "./measure";
import { stepFrom, type Dir } from "./nav";
import { firstOpen, rowsIn, widest } from "./firstOpen";
import { Note } from "./Note";
import { Paper } from "./Paper";
import { GUTTER, NARROW } from "./rows";
import { allTwig, bareTwig, ROOT, subjectTwig } from "./twigs";
import { useAnchor } from "./useAnchor";
import { useFolds } from "./useFolds";
import { FRAME, useHands, usePane, WINDOW } from "./useScroll";
import { useSettled } from "./useSettled";
import { useStops } from "./useStops";
import { useView } from "./useView";
import { beginAt, clampZ, LEGIBLE, marginOf, STEP, whole, zoomAt } from "./view";
import "./mind.css";

/** two clicks this close in time are one act */
const DOUBLE = 400;

export default function Mind({ atlas, world, domainId, selected, active, onSelect, onRead, onSubject, expose }: MapProps) {
  const l = useL();
  const box = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const [pane, readPane] = usePane(box);
  const domain = atlas.index.domains.find((d) => d.id === domainId);
  const root = useMemo(
    () => (world ? subjectTwig(world) : domain ? bareTwig(domain.title) : allTwig(l("学科", "Subjects"), atlas.index.domains)),
    [world, domain, atlas.index, l],
  );

  // the font may arrive, or change with the look, after the first drawing: widths are measured again then
  const [face, setFace] = useState("sans-serif");
  useEffect(() => {
    const read = () => box.current && setFace(getComputedStyle(box.current).fontFamily + (document.fonts?.status === "loaded" ? "" : ", sans-serif"));
    read();
    void document.fonts?.ready.then(read);
  }, [atlas.skin]);
  const width = useMemo(() => measurer(face), [face]);
  const slim = pane.w > 0 && pane.w < 700;
  const both = pane.w >= 1000;
  const m = useMemo(() => ({ width, max: slim ? NARROW : widest(root, pane, both, width), gutter: GUTTER }), [root, width, slim, both, pane.w]);
  const { open, set: setOpen, first } = useFolds(world, selected, root, pane, () => firstOpen(root, m, both, pane));
  const rows = useMemo(() => (slim ? 1 : rowsIn(root, first, m, both, pane)), [root, first, m, slim, both]);
  const pic = useMemo(() => layMind(root, (k) => open.has(k), { ...m, rows }, both), [root, open, m, rows, both]);

  const margin = marginOf(pane);
  const still = atlas.still || !active;
  const [z, eye] = useView(box, margin, still, readPane);
  useHands(box, eye, margin);
  const stopOf = useStops(world);

  // the place the keys are at: a node (then the URL has it), a subject, or the root
  const [subject, setSubject] = useState<string | null>(null);
  const want = (world ? selected : subject) ?? ROOT;
  const cur = pic.byKey.has(want) ? want : ROOT;
  const now = pic.byKey.get(cur)!;
  const node = world?.tree.byId.get(cur) ?? null;
  const noted = node && (!node.kids.length || ownCards(node) > 0) ? node : null;
  const [listed, setListed] = useState<string | null>(null);

  const { at, hold } = useAnchor(pic, cur, pane, margin, z, eye, still);
  const clicked = useRef(false);
  useSettled({ pic, cur, what: `${cur}/${listed === cur}`, of: `${domainId}/${!!world}`, pane, margin, eye, active, note, clicked });

  const focus = useRef(false);
  const item = () => box.current?.querySelector<HTMLElement>("[role=treeitem][tabindex='0']")?.focus({ preventScroll: true });
  useLayoutEffect(() => {
    if (!focus.current) return;
    focus.current = false;
    item();
  });
  const slept = useRef(false);
  useEffect(() => {
    if (!active) slept.current = true;
    else if (slept.current && document.activeElement === document.body) item();
  }, [active]);

  const goTo = useCallback(
    (key: string) => {
      focus.current = true;
      if (world) onSelect(key === ROOT ? null : key);
      else setSubject(key === ROOT ? null : key);
    },
    [world, onSelect],
  );
  const toggle = (key: string) => {
    const next = new Set(open);
    if (!next.delete(key)) next.add(key);
    hold.current = key;
    setOpen(next);
  };
  const act = (p: Placed) => {
    if (p.t.kind === "subject") onSubject(p.t.key);
    else if (p.t.kind === "leaf") onRead(p.t.key);
    else if (p.t.kind === "branch") toggle(p.t.key);
  };
  // a branch folds and unfolds; a leaf is chosen, and read when it is clicked again
  const last = useRef({ t: -DOUBLE, p: now });
  const pick = (p: Placed) => {
    const t = performance.now();
    const again = t - last.current.t < DOUBLE;
    const q = last.current.p;
    last.current = { t: again ? -DOUBLE : t, p };
    if (again) return q.t.kind === "leaf" ? onRead(q.t.key) : undefined;
    if (p.t.key !== cur) (clicked.current = true), goTo(p.t.key);
    if (p.t.kind !== "leaf" || p.t.key === cur) act(p);
  };
  const go = (id: string) => ((clicked.current = true), goTo(id));

  const arrow = (dir: Dir, pan: boolean): boolean => {
    const el = box.current;
    if (!el) return false;
    if (pan) return el.scrollBy(dir === "left" ? -140 : dir === "right" ? 140 : 0, dir === "up" ? -140 : dir === "down" ? 140 : 0), true;
    const inner = [...(note.current?.querySelectorAll<HTMLElement>("button, summary") ?? [])].filter((b) => b.getClientRects().length);
    const on = inner.findIndex((b) => b === document.activeElement);
    if (on >= 0) return dir === "up" || dir === "down" ? inner[on + (dir === "down" ? 1 : -1)]?.focus() : item(), true;
    const out = dir === (now.side === 1 ? "right" : "left");
    if (now.t.kind === "subject" && out) return onSubject(now.t.key), true;
    if (noted && !now.t.count && out) return inner[0]?.focus(), true;
    const s = stepFrom(pic, cur, dir);
    focus.current = true;
    if (s === "out") onSubject(null);
    else if (s && "open" in s) toggle(s.open);
    else if (s) goTo(s.to);
    return true;
  };
  const zoom = (dir: 1 | -1) => {
    const v = eye.goal();
    const [x, y] = [now.x * v.z + margin.x - v.l, now.y * v.z + margin.y - v.t];
    const seen = now.depth > 0 && x > 0 && y > 0 && x < pane.w && y < pane.h;
    eye.fly(zoomAt(v, clampZ(v.z * STEP ** dir), seen ? x : pane.w / 2, seen ? y : pane.h / 2, margin));
  };
  const fit = () => eye.fly(whole(pic, pane, margin) ?? beginAt(now, LEGIBLE, pane, margin));

  const live = useRef({ arrow, zoom, fit });
  live.current = { arrow, zoom, fit };
  useEffect(() => {
    const find = (sel: string) => box.current?.querySelector<HTMLElement>(sel) ?? null;
    expose({
      rectOf: (id, card) => {
        // the name itself, not the line it stands on
        const row = card && find(`[data-card="${CSS.escape(card)}"]`);
        const r = (row && row.getClientRects().length && textRect(row.lastElementChild)) || textRect(find(`[data-key="${CSS.escape(id)}"]`)?.firstElementChild);
        const b = box.current?.getBoundingClientRect();
        return r && b && r.bottom > b.top && r.top < b.bottom && r.left < b.right && r.right > b.left ? r : null;
      },
      arrow: (d, pan) => live.current.arrow(d, pan),
      zoom: (d) => live.current.zoom(d),
      fit: () => live.current.fit(),
    });
    return () => expose(null);
  }, [expose]);
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    act(now);
  };

  const win = { top: (pane.top - margin.y) / z, h: pane.h / z };
  return (
    <div class="mind">
      <div style={FRAME}>
        <div class="mind-box" style={WINDOW} ref={box} aria-busy={!!domainId && !world}>
          <div class="mind-size" style={{ width: `${pic.w * z + margin.x * 2}px`, height: `${pic.h * z + margin.y * 2}px` }}>
            <Paper pic={pic} at={at} win={win} z={z} margin={margin} cur={cur} node={node} tree={world?.tree ?? null} lang={domain?.lang ?? "zh"} stopOf={stopOf} onPick={pick} onKey={onKey} />
            {noted && world && (
              <Note key={noted.id} box={note} world={world} node={noted} at={{ x: now.x * z + margin.x, end: (now.x + now.w) * z + margin.x, y: now.y * z + margin.y, side: now.side }} width={Math.min(320, pane.w - 24)} onList={(on) => setListed(on ? noted.id : null)} onGo={go} onRead={onRead} />
            )}
          </div>
        </div>
        <div class="mind-tools">
          <button class="btn" onClick={() => zoom(-1)} aria-label={l("缩小", "Zoom out")}>−</button>
          <button class="btn" onClick={() => zoom(1)} aria-label={l("放大", "Zoom in")}>+</button>
          <button class="btn" onClick={fit}>{l("全图", "Whole map")}<Key of="0" /></button>
        </div>
      </div>
    </div>
  );
}
