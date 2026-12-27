import { useEffect, useRef } from "preact/hooks";
import type { MapProps } from "../../kernel/protocol";
import type { Engine } from "./engine";
import type { SubjectLayout } from "./table/subject";
import { listen, type Wishes } from "./ui/gestures";
import { FACE_PPU } from "./view/labels";

interface Pressed extends Pick<MapProps, "selected" | "onSelect" | "onSubject"> {
  engine: Engine | null;
  open: string | null;
  layout: SubjectLayout | null;
  /** the pointer takes over from the keyboard */
  onStart: () => void;
}

/** What the mouse and the fingers do on the table. */
export function usePointer(surface: { current: HTMLElement | null }, { engine, open, layout, selected, onStart, onSelect, onSubject }: Pressed): void {
  const wishes = useRef<Wishes>(null!);
  wishes.current = {
    drag: (a, b) => engine?.drive.drag(a, b),
    zoom: (p, f) => engine?.drive.zoomTo(p, f),
    point: (p) => {
      const hit = p && engine?.pick(p);
      const live = hit && (open !== hit.subject.id || hit.stack >= 0);
      const near = !open && !!engine && engine.drive.camera.ppu >= FACE_PPU;
      engine?.setHover(live ? { subject: hit.subject.id, stack: near || open === hit.subject.id ? hit.stack : -1 } : null);
      surface.current?.classList.toggle("is-over", !!(live || hit?.part));
    },
    press: (p, finger) => {
      onStart();
      const hit = engine?.pick(p);
      const near = !!engine && engine.drive.camera.ppu >= FACE_PPU;
      if (hit && hit.subject.id !== open) {
        // close enough to read the sheets, the one pressed is meant, not only its subject
        const sheet = !open && near ? hit.subject.layout?.stacks[hit.stack] : undefined;
        return sheet ? onSelect(sheet.id, hit.subject.id) : onSubject(hit.subject.id);
      }
      const id = hit && (hit.stack >= 0 ? layout?.stacks[hit.stack]?.id : hit.part?.id);
      if (!hit || !id || id === selected) return onSelect(null);
      // under a finger a small stack is a guess: first come close enough to read the names around it
      const alone = !!hit.part && !!layout?.stacks.some((k) => k.id === hit.part!.id);
      if (hit.part && (hit.stack >= 0 ? finger && !near : alone)) return engine!.drive.goTo(hit.part);
      onSelect(id);
    },
  };
  useEffect(
    () => (surface.current ? listen(surface.current, { drag: (a, b) => wishes.current.drag(a, b), zoom: (p, f) => wishes.current.zoom(p, f), point: (p) => wishes.current.point(p), press: (p, t) => wishes.current.press(p, t) }) : undefined),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );
}
