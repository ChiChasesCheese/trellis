import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { cardSeen } from "../../../tree";
import { useL } from "../../kernel/hooks";
import { parsePlace } from "../../kernel/place";
import type { MapProps } from "../../kernel/protocol";
import { footprint } from "./engine";
import type { Seen, Spot } from "./hands";
import { heightOf, SHEET } from "./table/measure";
import { layTable } from "./table/table";
import { Controls } from "./ui/Controls";
import { listen, type Wishes } from "./ui/gestures";
import { optionId, Places } from "./ui/Places";
import { Tray } from "./ui/Tray";
import { useStage } from "./useStage";
import { useSubjects } from "./useSubjects";
import { isNarrow, type TrayPlan } from "./view/tray";
import { walk, type Dir } from "./view/walk";
import "./stacks.css";

/** two selections closer together than this are a held key: nothing is animated */
const QUICK_MS = 320;

export default function Stacks({ atlas, world, domainId, selected, active, onSelect, onRead, onSubject, expose }: MapProps) {
  const l = useL();
  const { root, canvas, names, engine, view, blind } = useStage(atlas);
  const [touch] = useState(() => matchMedia("(pointer: coarse)").matches);
  const surface = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<string | null>(null);

  // ---- the table
  const narrow = view.w > 0 && isNarrow(view);
  const read = useSubjects(atlas.index.domains, world, active);
  const table = useMemo(() => layTable(atlas.index.domains, read, narrow ? 0.3 : 1.22), [atlas.index, read, narrow]);
  const subject = table.subjects.find((s) => s.id === domainId) ?? null;
  const layout = subject?.layout ?? null;
  const at = (id: string | null) => (id && layout ? layout.stacks.findIndex((s) => s.id === id) : -1);
  const stack = at(selected);
  const named = world ? world.trail.filter((n) => world.names(n.id)).length : 0;
  const seen: Seen = useCallback(
    (s, id) => {
      const n = world?.id === s ? world.tree.byId.get(id) : undefined;
      const cards = n && world!.names(id);
      return cards && n.seenIds ? cards.map((c) => cardSeen(n, c.id) === true) : null;
    },
    [world?.id, named], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // ---- where the reader is; a held key gets no animation
  const lastMove = useRef({ id: selected, at: 0, quick: false });
  if (lastMove.current.id !== selected) {
    const now = performance.now();
    lastMove.current = { id: selected, at: now, quick: !!selected && now - lastMove.current.at < QUICK_MS };
  }
  const quick = lastMove.current.quick || atlas.still;
  // the map is not told which card is being read; while it sleeps, the address says so
  const lastCard = useRef<string | null>(null);
  if (!active) {
    const p = parsePlace(location.hash);
    if (p.at === "card") lastCard.current = p.card;
  }

  const opened = useRef<string | null | undefined>(undefined);
  useLayoutEffect(() => engine?.setTable(table, seen), [engine, table, seen]);
  useLayoutEffect(() => {
    if (!engine || !view.w) return;
    engine.setOpen(domainId, opened.current === undefined);
    opened.current = domainId;
    setCursor(null);
  }, [engine, domainId, view.w > 0]);
  const wasOn = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!engine || !view.w) return;
    if (selected && !wasOn.current) engine.drive.enter();
    if (stack < 0) engine.lift(null, null, quick);
    if (!selected && wasOn.current) {
      engine.drive.leave();
      if (document.activeElement === document.body) list.current?.focus({ preventScroll: true });
    }
    const part = selected && stack < 0 ? (layout?.sections.find((x) => x.id === selected) ?? layout?.bands.find((x) => x.id === selected)) : null;
    if (part) engine.drive.goTo(part, quick);
    // a node of a subject that is still being read is not "on" yet
    wasOn.current = selected && !layout ? null : selected;
  }, [engine, selected, stack, layout, view.w > 0]); // eslint-disable-line react-hooks/exhaustive-deps
  const onPlan = (plan: TrayPlan) => {
    const k = layout?.stacks[stack];
    if (!engine || !k || !subject) return;
    engine.lift({ subject: subject.id, stack }, plan, quick);
    engine.drive.show(footprint(k), plan.room, heightOf(k.cards), quick);
  };
  useLayoutEffect(() => {
    engine?.setAwake(active && !blind);
    engine?.now();
  }, [engine, active, blind]);

  // ---- the keyboard's place on the table
  const here: string | null = selected && stack >= 0 ? selected : cursor;
  useLayoutEffect(() => {
    const spot: Spot | null = !here ? null : domainId ? { subject: domainId, stack: at(here) } : { subject: here, stack: -1 };
    engine?.setCursor(spot && (!domainId || spot.stack >= 0) && here !== selected ? spot : null);
  }, [engine, here, layout, domainId, selected]);
  const step = (dir: Dir) => {
    const spots = domainId ? (layout?.stacks ?? []) : table.subjects.map((s) => ({ x: s.rect.x + s.rect.w / 2, z: s.rect.z + s.rect.d / 2 }));
    const from = domainId ? at(here) : table.subjects.findIndex((s) => s.id === here);
    const to = walk(spots, from, dir);
    if (to < 0) return;
    if (!domainId) return setCursor(table.subjects[to]!.id);
    const k = layout!.stacks[to]!;
    if (stack >= 0) return onSelect(k.id);
    setCursor(k.id);
    engine?.drive.show(footprint(k), { x: 40, y: 70, w: view.w - 80, h: view.h - 140 }, heightOf(k.cards), true);
  };
  const arrow = (dir: Dir, pan: boolean): boolean => {
    if (pan) return engine?.drive.nudge(1, dir === "left" ? -0.25 : dir === "right" ? 0.25 : 0, dir === "up" ? -0.25 : dir === "down" ? 0.25 : 0), true;
    const card = document.activeElement?.closest<HTMLElement>(".stacks-tray [data-card]");
    if (card && (dir === "up" || dir === "down")) {
      const next = dir === "up" ? card.parentElement?.previousElementSibling : card.parentElement?.nextElementSibling;
      next?.querySelector("button")?.focus();
      return true;
    }
    list.current?.focus({ preventScroll: true });
    step(dir);
    return true;
  };
  const choose = (id: string) => (domainId ? (id === selected ? onRead(id) : onSelect(id)) : onSubject(id));
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (here) choose(here);
  };

  // ---- the pointer
  const wishes = useRef<Wishes>(null!);
  wishes.current = {
    drag: (a, b) => engine?.drive.drag(a, b),
    zoom: (p, f) => engine?.drive.zoomTo(p, f),
    point: (p) => {
      const hit = p && engine?.pick(p);
      const live = hit && (domainId !== hit.subject.id || hit.stack >= 0);
      engine?.setHover(live ? { subject: hit.subject.id, stack: domainId === hit.subject.id ? hit.stack : -1 } : null);
      surface.current?.classList.toggle("is-over", !!(live || hit?.part));
    },
    press: (p, finger) => {
      setCursor(null);
      const hit = engine?.pick(p);
      if (hit && hit.subject.id !== domainId) return onSubject(hit.subject.id);
      const id = hit && (hit.stack >= 0 ? layout?.stacks[hit.stack]?.id : hit.part?.id);
      if (!hit || !id || id === selected) return onSelect(null);
      // under a finger a small stack is a guess: first come close enough to read the names around it
      const small = finger && engine!.drive.camera.ppu * SHEET.w < 58;
      if (hit.part && (hit.stack >= 0 ? small : at(hit.part.id) >= 0)) return engine!.drive.goTo(hit.part);
      onSelect(id);
    },
  };
  useEffect(() => surface.current ? listen(surface.current, { drag: (a, b) => wishes.current.drag(a, b), zoom: (p, f) => wishes.current.zoom(p, f), point: (p) => wishes.current.point(p), press: (p, t) => wishes.current.press(p, t) }) : undefined, []);

  // ---- what the shell may ask
  const live = useRef({ arrow, rect: (_: string): DOMRect | null => null });
  live.current = {
    arrow,
    rect: (id) => {
      const i = lastCard.current ? (world?.names(id)?.findIndex((c) => c.id === lastCard.current) ?? 0) : 0;
      const b = engine?.boxOf(id, i);
      const o = root.current?.getBoundingClientRect();
      if (!b || !o || blind || b.x > o.width || b.y > o.height || b.x + b.w < 0 || b.y + b.h < 0) return null;
      return new DOMRect(o.x + b.x, o.y + b.y, b.w, b.h);
    },
  };
  useEffect(() => {
    if (!engine) return;
    expose({ rectOf: (id) => live.current.rect(id), zoom: (d) => engine.drive.nudge(d > 0 ? 1.5 : 1 / 1.5, 0, 0), fit: () => engine.drive.goHome(false, true), arrow: (d, pan) => live.current.arrow(d, pan) });
    return () => expose(null);
  }, [engine, expose]);

  const node = stack >= 0 && selected ? world?.tree.byId.get(selected) : undefined;
  return (
    <div class={`stacks${blind ? " is-blind" : ""}`} ref={root}>
      <div class="stacks-surface" ref={surface}>
        <canvas ref={canvas} aria-hidden="true" />
        <div class="stacks-names" ref={names} aria-hidden="true" />
      </div>
      {blind && <p class="stacks-note" role="status">{l("这台设备现在画不出桌面，下面是同样的内容。", "This device cannot draw the table right now. The same places are listed here.")}</p>}
      <div
        class="stacks-places"
        ref={list}
        role="listbox"
        tabIndex={0}
        aria-label={subject ? l(`${subject.title}：每一摞卡片`, `${subject.title}: stacks of cards`) : l("所有学科", "All subjects")}
        aria-activedescendant={here ? optionId(here) : undefined}
        onKeyDown={onKey}
        onFocus={() => !here && !surface.current?.matches(":active") && setCursor(domainId ? (layout?.stacks[0]?.id ?? null) : (table.subjects[0]?.id ?? null))}
        onBlur={() => setCursor(null)}
      >
        <Places subject={subject} subjects={table.subjects} selected={selected} onPick={choose} />
      </div>
      {engine && world && node && !blind && view.w > 0 && (
        <Tray key={node.id} world={world} node={node} count={layout!.stacks[stack]!.cards} view={view} touch={touch} engine={engine} last={lastCard.current} quick={quick} onPlan={onPlan} onRead={(c) => ((lastCard.current = c), onRead(node.id, c))} onClose={() => onSelect(null)} />
      )}
      {engine && !blind && <Controls engine={engine} view={view} table={table} folded={!!node && narrow} />}
    </div>
  );
}
