import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { useCommands, useL } from "../../kernel/hooks";
import type { MapProps } from "../../kernel/protocol";
import { textRect } from "../../ui/textRect";
import { Foot } from "./Foot";
import { layMind, type Placed } from "./layout";
import { measurer } from "./measure";
import { relevel, stepFrom, unfoldUnder, type Dir } from "./nav";
import { firstOpen, middle, rowsIn, widest } from "./firstOpen";
import { Paper } from "./Paper";
import { AIR, GUTTER, NARROW } from "./rows";
import { allTwig, bareTwig, cardKey, cardOf, ROOT, subjectTwig } from "./twigs";
import { useAnchor } from "./useAnchor";
import { useFolds } from "./useFolds";
import { FRAME, useDrag, usePane, WINDOW } from "./useScroll";
import { useSettled } from "./useSettled";
import { useStops } from "./useStops";
import "./mind.css";

export default function Mind({ atlas, world, domainId, selected, active, onSelect, onRead, onSubject, expose }: MapProps) {
  const l = useL();
  const box = useRef<HTMLDivElement>(null);
  const [pane, readPane] = usePane(box);
  useDrag(box);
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
  const { open, set: setOpen, reset } = useFolds(world, selected, root, pane, () => firstOpen(root, m, both, pane));
  const pic = useMemo(() => layMind(root, (k) => open.has(k), { ...m, rows: slim ? 1 : rowsIn(root, open, m, both, pane) }, both), [root, open, m, slim, both, pane.h]);
  const pad = { x: slim ? 20 : pic.w > pane.w - 32 ? AIR : Math.floor((pane.w - pic.w) / 2), y: Math.max(120, Math.round(pane.h / 2)) };

  const stopOf = useStops(world);

  // the place the keys are at: a node (then the URL has it), a card, a subject, or the root
  const [card, setCard] = useState<string | null>(null);
  const [subject, setSubject] = useState<string | null>(null);
  const cardLeaf = card ? pic.byKey.get(cardKey(card))?.parent?.t.key : null;
  const want = world ? (card && cardLeaf === selected ? cardKey(card) : (selected ?? ROOT)) : (subject ?? ROOT);
  const cur = pic.byKey.has(want) ? want : ROOT;

  const { at, hold } = useAnchor(box, pic, cur, pane, pad, atlas.still || !active, readPane);

  const recentre = useSettled(box, pic, cur, pane, pad, `${domainId}/${!!world}`, active, slim, readPane);

  const focus = useRef(false);
  useLayoutEffect(() => {
    if (!focus.current) return;
    focus.current = false;
    box.current?.querySelector<HTMLElement>("[role=treeitem][tabindex='0']")?.focus({ preventScroll: true });
  });
  const slept = useRef(false);
  useEffect(() => {
    if (!active) slept.current = true;
    else if (slept.current && document.activeElement === document.body) box.current?.querySelector<HTMLElement>("[role=treeitem][tabindex='0']")?.focus({ preventScroll: true });
  }, [active]);

  const goTo = useCallback(
    (key: string) => {
      focus.current = true;
      if (!world) return void setSubject(key === ROOT ? null : key);
      const c = cardOf(key);
      setCard(c);
      const leaf = c ? pic.byKey.get(key)?.parent?.t.key : key;
      onSelect(leaf === ROOT || !leaf ? null : leaf);
    },
    [world, pic, onSelect],
  );
  const toggle = useCallback(
    (key: string) => {
      const next = new Set(open);
      if (!next.delete(key)) next.add(key);
      hold.current = key;
      setOpen(next);
    },
    [open, setOpen],
  );
  const read = (p: Placed) => {
    const c = cardOf(p.t.key);
    if (p.t.kind === "subject") onSubject(p.t.key);
    else if (c) onRead(p.parent!.t.key, c);
    else if (p.t.key !== ROOT) onRead(p.t.key);
  };
  const pick = (p: Placed) => {
    const { key, kind, count } = p.t;
    if (kind === "subject" || kind === "card") return read(p);
    goTo(key);
    if (count && key !== ROOT) toggle(key);
  };
  const arrow = (dir: Dir, pan: boolean): boolean => {
    const el = box.current;
    if (!el) return false;
    if (pan) return el.scrollBy(dir === "left" ? -140 : dir === "right" ? 140 : 0, dir === "up" ? -140 : dir === "down" ? 140 : 0), true;
    const p = pic.byKey.get(cur)!;
    if (p.t.kind === "subject" && dir === (p.side === 1 ? "right" : "left")) return onSubject(p.t.key), true;
    const s = stepFrom(pic, cur, dir);
    focus.current = true;
    if (s === "out") onSubject(null);
    else if (s && "open" in s) toggle(s.open);
    else if (s) goTo(s.to);
    return true;
  };
  const now = pic.byKey.get(cur)!;
  const node = world?.tree.byId.get(now.t.kind === "card" ? now.parent!.t.key : cur) ?? null;
  // folding a card folds the leaf it is on
  const fold = () => {
    const p = now.t.kind === "card" ? now.parent! : now;
    if (p.t.key === ROOT || !p.t.count) return;
    if (p !== now) goTo(p.t.key);
    toggle(p.t.key);
  };
  const foldAll = () => {
    const p = now.t.kind === "card" ? now.parent! : now;
    hold.current = p.t.key;
    if (p !== now) goTo(p.t.key);
    setOpen(unfoldUnder(p.t, open));
  };
  // under the chosen title, or everywhere when none is chosen; what is in the middle of the window stays there
  const level = (d: 1 | -1) => {
    const p = now.t.kind === "card" ? now.parent! : now;
    if (p !== now) goTo(p.t.key);
    hold.current = p.t.key === ROOT ? middle(pic, pad, pane) : p.t.key;
    setOpen(relevel(p.t, open, d));
  };

  const selectedNow = useRef(selected);
  selectedNow.current = selected;
  const live = useRef({ arrow, level, fold, foldAll });
  live.current = { arrow, level, fold, foldAll };
  useEffect(() => {
    const find = (id: string) => box.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(id)}"]`) ?? null;
    expose({
      rectOf: (id, c) => {
        // the name itself, not the line it stands on
        const r = textRect(((c && find(cardKey(c))) || find(id))?.firstElementChild);
        const b = box.current?.getBoundingClientRect();
        return r && b && r.bottom > b.top && r.top < b.bottom && r.left < b.right ? r : null;
      },
      arrow: (d, pan) => live.current.arrow(d, pan),
      zoom: (d) => live.current.level(d),
      fit: () => {
        recentre();
        setCard(null);
        setSubject(null);
        if (world && selectedNow.current) onSelect(null);
        reset();
      },
    });
    return () => expose(null);
  }, [expose, world, onSelect, reset, recentre]);
  useCommands(
    () => [
      { id: "mind-fold", group: "map", name: { zh: "展开或收起这一枝", en: "Unfold or fold this branch" }, keys: ["e"], when: (q) => q.at === "map" && !!q.domain, run: () => live.current.fold() },
      { id: "mind-all", group: "map", name: { zh: "整枝展开或收起", en: "Unfold or fold everything under it" }, keys: ["shift+e"], when: (q) => q.at === "map" && !!q.domain, run: () => live.current.foldAll() },
    ],
    [],
  );
  const onKey: (e: KeyboardEvent) => void = (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (e.key === "Enter") read(now);
    else if (world) fold();
  };

  return (
    <div class="mind">
      <div style={FRAME}>
      <div class="mind-box" style={WINDOW} ref={box} aria-busy={!!domainId && !world}>
        <Paper pic={pic} at={at} pane={pane} pad={pad} cur={cur} node={node} tree={world?.tree ?? null} lang={domain?.lang ?? "zh"} stopOf={stopOf} onPick={pick} onKey={onKey} />
      </div>
      </div>
      {world && <Foot world={world} node={node} open={now.open} foldable={now.t.count > 0 && cur !== ROOT} onFold={fold} onAll={foldAll} onLevel={level} onGo={goTo} />}
    </div>
  );
}
