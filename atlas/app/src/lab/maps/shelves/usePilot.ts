// Keeps the place (which subject, which node) and the camera in step, both ways: a new place moves the camera, a zoom that
// comes to rest somewhere else changes the place.
import { useLayoutEffect, useMemo, useRef } from "preact/hooks";
import type { MapProps } from "../../kernel/protocol";
import { hold, reveal, toSheet, zoomAt, type View } from "./camera";
import type { Cell, Sheet } from "./flow";
import { blockAt, cellAt, LEAF, nearestStop, nextStop, PAD, stopsFor, TITLES, viewAll, viewBranch, viewLeaf, viewSubject } from "./levels";
import { HEAD, CELL, type Plate } from "./plate";
import type { Stage } from "./stage";

const FLIGHT = 290;
const SETTLE = 200;
export const near = (k: number) => k >= LEAF * 0.92;

type Asked = Pick<MapProps, "domainId" | "selected" | "active" | "onSelect" | "onSubject" | "onRead"> & {
  plate: Plate;
  sheets: ReadonlyMap<string, Sheet>;
  still: boolean;
  /** bumps when the stage changed size */
  sized: number;
};

export interface Pilot {
  settle: (zoomed: boolean, x: number, y: number) => void;
  push: (dx: number, dy: number) => void;
  zoomBy: (f: number, x: number, y: number) => void;
  step: (dir: 1 | -1) => void;
  fit: () => void;
  /** a click on the map */
  pick: (x: number, y: number) => void;
  /** choose a node and go up to it */
  open: (id: string) => void;
}

export function usePilot(stage: { current: Stage | null }, asked: Asked): Pilot {
  const now = useRef(asked);
  now.current = asked;
  /** the place the camera already shows */
  const shown = useRef<{ domain: string | null; node: string | null; sized: number } | null>(null);
  /** set by a click: the next place is something to go up to, not a step along the way */
  const closer = useRef<string | null>(null);
  const slept = useRef(false);
  /** a node picked in a subject that is not open yet */
  const later = useRef<{ domain: string; node: string } | null>(null);

  const api = useMemo(() => {
    const p = () => now.current;
    const ms = (n: number) => (p().still ? 0 : n);
    const block = () => (p().domainId ? (p().plate.byId.get(p().domainId!) ?? null) : null);
    const bound = (v: View) => hold(v, p().plate, stage.current!.size, PAD);
    const place = (domain: string | null, node: string | null) => (shown.current = { domain, node, sized: p().sized });
    const goNode = (domain: string, node: string) => {
      closer.current = node;
      if (domain === p().domainId) return p().onSelect(node);
      later.current = { domain, node };
      p().onSubject(domain);
    };
    const api: Pilot = {
      push: (dx, dy) => {
        const s = stage.current!;
        s.look(bound({ ...s.view, x: s.view.x - dx / s.view.k, y: s.view.y - dy / s.view.k }));
      },
      zoomBy: (f, x, y) => {
        const s = stage.current!;
        const min = viewAll(p().plate, s.size).k * 0.9;
        s.look(bound(zoomAt(s.view, Math.min(LEAF * 1.15, Math.max(min, s.view.k * f)), x, y)));
      },
      settle: (zoomed, x, y) => {
        const s = stage.current;
        if (!s || !zoomed || !p().active) return;
        const at = toSheet(s.view, x, y);
        const b = blockAt(p().plate, at.x, at.y, true)!;
        const stop = nearestStop(stopsFor(p().plate, b, s.size), s.view.k);
        if (stop.level === "all") {
          s.fly(viewAll(p().plate, s.size), ms(SETTLE));
          if (p().domainId) place(null, null), p().onSubject(null);
          return;
        }
        const v = stop.level === "subject" ? viewSubject(b, s.size) : bound(zoomAt(s.view, stop.k, x, y));
        const sheet = p().sheets.get(b.id);
        const c = stop.level === "leaf" && sheet ? cellAt(sheet, at.x, at.y) : null;
        if (c && c.n.id !== p().selected) return goNode(b.id, c.n.id);
        s.fly(v, ms(SETTLE));
        if (b.id !== p().domainId) place(b.id, null), p().onSubject(b.id);
      },
      step: (dir) => {
        const s = stage.current;
        if (!s) return;
        const { plate, selected, sheets, domainId } = p();
        const from = s.goal ?? s.view;
        const mid = toSheet(from, s.size.w / 2, s.size.h / 2);
        const b = block() ?? blockAt(plate, mid.x, mid.y, true);
        const stop = nextStop(stopsFor(plate, b, s.size), from.k, dir);
        if (!stop || !b) return;
        if (stop.level === "all") {
          s.fly(viewAll(plate, s.size), ms(FLIGHT));
          if (domainId) place(null, null), p().onSubject(null);
          return;
        }
        const c = selected ? sheets.get(b.id)?.byId.get(selected) : undefined;
        const v = stop.level === "subject" ? viewSubject(b, s.size) : c && stop.level === "leaf" ? viewLeaf(c, s.size) : bound(aim(from, stop.k, c, s));
        s.fly(v, ms(FLIGHT));
        if (b.id !== domainId) place(b.id, null), p().onSubject(b.id);
      },
      fit: () => {
        const s = stage.current;
        if (!s) return;
        s.fly(viewAll(p().plate, s.size), ms(FLIGHT));
        if (p().domainId) place(null, null), p().onSubject(null);
      },
      pick: (x, y) => {
        const s = stage.current!;
        const at = toSheet(s.view, x, y);
        const b = blockAt(p().plate, at.x, at.y);
        if (!b) return;
        // far out a cell is a hair: a click opens the subject
        if (s.view.k < 6 && b.id !== p().domainId) return p().onSubject(b.id);
        const sheet = p().sheets.get(b.id);
        const c = sheet && cellAt(sheet, at.x, at.y);
        if (c) return c.n.id === p().selected && near(s.view.k) && c.cards ? p().onRead(c.n.id) : c.n.id === p().selected ? api.open(c.n.id) : goNode(b.id, c.n.id);
        if (b.id !== p().domainId) p().onSubject(b.id);
        else if (at.y < b.y + HEAD || p().selected) p().onSelect(null);
      },
      open: (id) => {
        const { domainId, selected, sheets } = p();
        const s = stage.current;
        const c = domainId ? sheets.get(domainId)?.byId.get(id) : undefined;
        if (!s || !domainId || !c) return;
        if (id !== selected) return goNode(domainId, id);
        s.fly(c.n.kids.length ? viewBranch(sheets.get(domainId)!, id, s.size)! : viewLeaf(c, s.size), ms(FLIGHT));
      },
    };
    return api;
  }, [stage]);

  const { domainId, selected, active, plate, sheets, still, sized, onSelect } = asked;
  const sheet = domainId ? sheets.get(domainId) : undefined;
  useLayoutEffect(() => {
    const s = stage.current;
    if (!s?.size.w) return;
    const was = shown.current;
    if (!active) return void (slept.current = true);
    const woke = slept.current;
    slept.current = false;
    const wait = later.current;
    if (wait && wait.domain === domainId && sheet) {
      later.current = null;
      return onSelect(wait.node);
    }
    if (was && was.domain === domainId && was.node === selected && was.sized === sized) return;
    const glide = was && !woke && !still && was.sized === sized ? FLIGHT : 0;
    const done = () => void (shown.current = { domain: domainId, node: selected, sized });
    const b = domainId ? plate.byId.get(domainId) : undefined;
    if (!b) return s.fly(viewAll(plate, s.size), glide), done();
    const c = selected ? sheet?.byId.get(selected) : undefined;
    if (!c) {
      // on the way to a node picked elsewhere: hold still until its tree is in
      if (!(wait && wait.domain === domainId)) s.fly(viewSubject(b, s.size), glide);
      // a link to a node whose tree is still loading: go up to it once it is in
      if (selected && !sheet) (closer.current = selected), (shown.current = { domain: domainId, node: null, sized });
      else done();
      return;
    }
    const want = closer.current === selected;
    closer.current = null;
    const walking = was?.domain === domainId && was.node && was.sized === sized && !want;
    const up = walking && isAbove(c, was.node!, sheet!);
    if (walking && !up) {
      const from = s.goal ?? s.view;
      if (near(from.k)) s.look(viewLeaf(c, s.size, from.k));
      else s.look(reveal(from, { x: c.x, y: c.y, w: CELL, h: c.h }, s.size, { l: 40, t: 56, r: 40, b: 56 }));
    } else if (was?.domain === domainId && !was.node && !want) {
      // the first step of a walk begins where the eye is
      s.look(reveal(s.goal ?? s.view, { x: c.x, y: c.y, w: CELL, h: c.h }, s.size, { l: 40, t: 56, r: 40, b: 56 }));
    } else s.fly(c.n.kids.length && c.head ? viewBranch(sheet!, c.n.id, s.size)! : viewLeaf(c, s.size), glide);
    done();
    // the card is about to fall back onto the map: it must be drawn before anyone looks
    if (woke) s.draw();
  }, [domainId, selected, active, plate, sheet, sized, still, onSelect, stage]);

  return api;
}

const isAbove = (c: Cell, id: string, sheet: Sheet): boolean => {
  for (let n = sheet.byId.get(id)?.n; n?.parent; n = sheet.byId.get(n.parent)?.n) if (n.parent === c.n.id) return true;
  return false;
};
/** Zoom towards the chosen cell when it is in view, else towards the middle. */
function aim(from: View, k: number, c: Cell | undefined, s: Stage): View {
  const x = c ? (c.x + CELL / 2 - from.x) * from.k : -1;
  const y = c ? (c.y - from.y) * from.k : -1;
  if (c && k >= TITLES && x > 0 && y > 0 && x < s.size.w && y < s.size.h) {
    const v = zoomAt(from, k, x, y);
    return reveal(v, { x: c.x, y: c.y, w: CELL, h: c.h }, s.size, { l: 40, t: 56, r: 40, b: 56 });
  }
  return zoomAt(from, k, s.size.w / 2, s.size.h / 2);
}
