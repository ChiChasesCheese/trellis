// Keeps the place (which subject, which node) and the camera in step. A new place moves the camera, no further than it must. The
// hands move only the camera: it stays where they leave it, and at most the name of the subject in the path follows.
import { useLayoutEffect, useMemo, useRef } from "preact/hooks";
import type { MapProps } from "../../kernel/protocol";
import { hold, toSheet, zoomAt, type Size, type View } from "./camera";
import type { Cell, Sheet } from "./flow";
import { aim, blockAt, cellAt, follow, LEAF, nextStop, PAD, showLeaf, stopsFor, TITLES, viewAll, viewBranch, viewLeaf, viewSubject } from "./levels";
import { HEAD, type Plate } from "./plate";
import type { Stage } from "./stage";

const FLIGHT = 280;
/** two clicks this close in time are one act: the second means what the first did */
const DOUBLE = 400;
/** a place that opens in place: a leaf, or a branch with cards of its own */
export const holds = (c: Cell): boolean => !c.n.kids.length || c.cards > 0;

type Asked = Pick<MapProps, "domainId" | "selected" | "active" | "onSelect" | "onSubject" | "onRead"> & {
  plate: Plate;
  sheets: ReadonlyMap<string, Sheet>;
  still: boolean;
  /** bumps when the stage changed size */
  sized: number;
  /** what hangs from the chosen leaf is shown */
  opened: boolean;
  setOpened: (on: boolean) => void;
};

export interface Pilot {
  /** false when there was nothing to move */
  push: (dx: number, dy: number) => boolean;
  zoomBy: (f: number, x: number, y: number) => void;
  /** the path may name another subject */
  follow: () => void;
  step: (dir: 1 | -1) => void;
  fit: () => void;
  /** a click on the map */
  pick: (x: number, y: number) => void;
  /** choose a node and show what is there */
  open: (id: string) => void;
}
interface Shown {
  domain: string | null;
  node: string | null;
  opened: boolean;
  sized: number;
  size: Size;
}

export function usePilot(stage: { current: Stage | null }, asked: Asked): Pilot {
  const now = useRef(asked);
  now.current = asked;
  /** the place the camera already shows */
  const shown = useRef<Shown | null>(null);
  /** set by a click: what the next place is to be shown for, not a step along the way */
  const wanted = useRef<string | null>(null);
  /** the reader has moved the picture since it last went anywhere by itself */
  const byHand = useRef(false);
  const [waiting, slept] = [useRef(false), useRef(false)];

  const api = useMemo(() => {
    const p = () => now.current;
    const bound = (v: View) => hold(v, p().plate, stage.current!.size, PAD);
    /** the place changes and the picture does not */
    const place = (domain: string | null, node: string | null) => (shown.current = { domain, node, opened: false, sized: p().sized, size: stage.current!.size });
    const fly = (v: View) => ((byHand.current = false), stage.current!.fly(v, p().still ? 0 : FLIGHT));
    const goNode = (domain: string, node: string) => {
      wanted.current = node;
      p().setOpened(true);
      p().onSelect(node, domain === p().domainId ? undefined : domain);
    };
    let last = { t: -DOUBLE, id: "" };
    const api: Pilot = {
      push: (dx, dy) => {
        const s = stage.current!;
        const v = bound({ ...s.view, x: s.view.x - dx / s.view.k, y: s.view.y - dy / s.view.k });
        byHand.current = true;
        const moved = Math.abs(v.x - s.view.x) + Math.abs(v.y - s.view.y) > 1e-6;
        s.look(v);
        return moved;
      },
      zoomBy: (f, x, y) => {
        const s = stage.current!;
        const min = viewAll(p().plate, s.size).k * 0.9;
        byHand.current = true;
        s.look(bound(zoomAt(s.view, Math.min(LEAF * 1.15, Math.max(min, s.view.k * f)), x, y)));
      },
      follow: () => {
        const s = stage.current;
        const { active, selected, plate, domainId, onSubject } = p();
        // something chosen keeps its place in the path until it is let go
        if (!s || !active || selected) return;
        const to = follow(plate, s.view, s.size, domainId);
        if (to !== domainId) place(to, null), onSubject(to, true);
      },
      step: (dir) => {
        const s = stage.current;
        if (!s) return;
        const { plate, selected, sheets, domainId } = p();
        const from = s.goal ?? s.view;
        const mid = toSheet(from, s.size.w / 2, s.size.h / 2);
        const b = (domainId && plate.byId.get(domainId)) || blockAt(plate, mid.x, mid.y, true);
        const stop = nextStop(stopsFor(plate, b, s.size), from.k, dir);
        if (!stop || !b) return;
        const c = selected ? sheets.get(b.id)?.byId.get(selected) : undefined;
        fly(stop.level === "all" ? viewAll(plate, s.size) : stop.level === "subject" ? viewSubject(b, s.size) : bound(aim(from, stop.k, c, s.size)));
        const to = stop.level === "all" ? null : b.id;
        if (!selected && to !== domainId) place(to, null), p().onSubject(to);
      },
      fit: () => {
        const s = stage.current;
        if (!s) return;
        fly(viewAll(p().plate, s.size));
        if (p().domainId) place(null, null), p().onSubject(null);
      },
      pick: (x, y) => {
        const s = stage.current!;
        const t = performance.now();
        const again = t - last.t < DOUBLE;
        const first = last.id;
        last = { t: again ? -DOUBLE : t, id: "" };
        // the picture may have moved under the second click of two
        if (again) return first && p().selected === first ? p().onRead(first) : undefined;
        const at = toSheet(s.view, x, y);
        const b = blockAt(p().plate, at.x, at.y);
        const { domainId, selected, opened } = p();
        // far out a cell is a hair: a click opens the subject
        if (b && s.view.k < 6 && b.id !== domainId) return p().onSubject(b.id);
        const sheet = b && p().sheets.get(b.id);
        const c = sheet && cellAt(sheet, at.x, at.y);
        if (c) {
          last.id = c.n.id;
          if (c.n.id !== selected) return goNode(b.id, c.n.id);
          return c.n.cards && (opened || !holds(c)) ? p().onRead(c.n.id) : api.open(c.n.id);
        }
        if (b && b.id !== domainId) return p().onSubject(b.id);
        // beside everything: let go of what is chosen, and stay
        if (selected) place(domainId, null), p().onSelect(null);
        else if (b && at.y < b.y + HEAD) fly(viewSubject(b, s.size));
      },
      open: (id) => {
        const { domainId, selected, opened, setOpened, onRead } = p();
        if (!stage.current || !domainId) return;
        if (id !== selected) return goNode(domainId, id);
        if (opened) return onRead(id);
        wanted.current = id;
        setOpened(true);
      },
    };
    return api;
  }, [stage]);

  const { domainId, selected, active, plate, sheets, still, sized, opened } = asked;
  const sheet = domainId ? sheets.get(domainId) : undefined;
  useLayoutEffect(() => {
    const s = stage.current;
    if (!s?.size.w) return;
    const was = shown.current;
    if (!active) return void (slept.current = true);
    const woke = slept.current;
    slept.current = false;
    const same = was?.domain === domainId && was.node === selected;
    const resized = !!was && was.sized !== sized;
    const done = (node = selected) => void (shown.current = { domain: domainId, node, opened, sized, size: s.size });
    if (same && !resized && (was.opened || !opened)) return done();
    const from = s.goal ?? s.view;
    if (same && resized && byHand.current) {
      // the reader's own view survives another size: its middle stays the middle
      s.look(hold({ ...from, x: from.x + (was.size.w - s.size.w) / 2 / from.k, y: from.y + (was.size.h - s.size.h) / 2 / from.k }, plate, s.size, PAD));
      return done();
    }
    const go = (v: View, soft = true) => {
      byHand.current = false;
      if (v !== from || resized || !was) s.fly(v, soft && was && !woke && !still && !resized ? FLIGHT : 0);
    };
    const b = domainId ? plate.byId.get(domainId) : undefined;
    if (!b) return go(viewAll(plate, s.size)), done();
    const c = selected ? sheet?.byId.get(selected) : undefined;
    if (!c) {
      // a link to a node whose tree is still loading: go there once it is in, unless the reader has gone elsewhere
      const waits = !!selected && !sheet;
      if (!waits || was?.domain !== domainId) go(viewSubject(b, s.size));
      waiting.current = waits;
      return done(waits ? null : selected);
    }
    const late = waiting.current;
    waiting.current = false;
    if (late && byHand.current) return done();
    const want = late || wanted.current === selected;
    wanted.current = null;
    if (!was || resized || woke || (was.domain !== domainId && !want)) go(c.n.kids.length && c.head ? viewBranch(sheet!, c.n.id, s.size)! : viewLeaf(c, s.size));
    else if (want && c.n.kids.length && from.k < TITLES) go(viewBranch(sheet!, c.n.id, s.size)!);
    // a held arrow key must not wait for a flight
    else go(showLeaf(from, c, s.size, opened && holds(c)), want || (opened && !was.opened));
    done();
    // a card is about to fall back onto the map
    if (woke) s.draw();
  }, [domainId, selected, active, plate, sheet, sized, still, opened, stage]);

  return api;
}
