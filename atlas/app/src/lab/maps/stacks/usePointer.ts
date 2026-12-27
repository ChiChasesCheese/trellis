import { useEffect, useRef, useState } from "preact/hooks";
import type { MapProps } from "../../kernel/protocol";
import type { Engine } from "./engine";
import type { SubjectLayout } from "./table/subject";
import { listen, type Wishes } from "./ui/gestures";
import type { Point } from "./view/camera";
import { FACE_PPU } from "./view/labels";

interface Pressed extends Pick<MapProps, "selected" | "onSelect" | "onRead" | "onSubject"> {
  engine: Engine | null;
  open: string | null;
  layout: SubjectLayout | null;
  /** the pointer takes over from the keyboard */
  onStart: () => void;
}

/** two presses this close together, in milliseconds and pixels, are one double click */
const DOUBLE = { ms: 420, px: 8 };
/** the reader knows how to zoom, for as long as the page is open */
let zoomed = false;

/** What the mouse and the fingers do on the table. The answer counts how often a wheel found nothing to move. */
export function usePointer(surface: { current: HTMLElement | null }, { engine, open, layout, selected, onStart, onSelect, onRead, onSubject }: Pressed): number {
  const [stuck, setStuck] = useState(0);
  const last = useRef<{ at: Point; time: number; stack: string | null }>({ at: { x: 0, y: 0 }, time: -1e9, stack: null });
  const near = () => !!engine && engine.drive.camera.ppu >= FACE_PPU;
  const wishes = useRef<Wishes>(null!);
  wishes.current = {
    drag: (a, b) => engine?.drive.drag(a, b),
    pan: (dx, dy) => {
      if (engine && !engine.drive.pan(dx, dy) && !zoomed) setStuck((n) => n + 1);
    },
    zoom: (p, f) => {
      zoomed = true;
      engine?.drive.zoomTo(p, f);
    },
    point: (p) => {
      const hit = p && engine?.pick(p);
      const live = hit && (open !== hit.subject.id || hit.stack >= 0);
      engine?.setHover(live ? { subject: hit.subject.id, stack: near() || open === hit.subject.id ? hit.stack : -1 } : null);
      surface.current?.classList.toggle("is-over", !!(live || hit?.part));
    },
    press: (p) => {
      onStart();
      const time = performance.now();
      const before = last.current;
      last.current = { at: p, time: -1e9, stack: null };
      // the table may have moved between the two clicks of a double click: the second means what the first one chose
      if (time - before.time < DOUBLE.ms && Math.hypot(p.x - before.at.x, p.y - before.at.y) < DOUBLE.px) return before.stack ? onRead(before.stack) : undefined;
      const hit = engine?.pick(p);
      if (!hit) return onSelect(null);
      const theirs = hit.subject.id !== open;
      // close enough to read the sheets, the one pressed is meant; from further off the subject it lies in
      const stack = theirs && !near() ? undefined : (theirs ? hit.subject.layout : layout)?.stacks[hit.stack]?.id;
      if (theirs || stack || hit.part) last.current = { at: p, time, stack: stack ?? null };
      if (theirs) return stack ? onSelect(stack, hit.subject.id) : onSubject(hit.subject.id);
      if (stack && stack === selected) return onRead(stack);
      onSelect(stack ?? hit.part?.id ?? null);
    },
  };
  useEffect(
    () => (surface.current ? listen(surface.current, { drag: (a, b) => wishes.current.drag(a, b), pan: (x, y) => wishes.current.pan(x, y), zoom: (p, f) => wishes.current.zoom(p, f), point: (p) => wishes.current.point(p), press: (p) => wishes.current.press(p) }) : undefined),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );
  return stuck;
}
