// What the plate does for the shell: the arrow keys, the zoom keys, and where a node or a card is drawn.
import { useCallback, useLayoutEffect } from "preact/hooks";
import type { MapProps, World } from "../../kernel/protocol";
import { textRect } from "../../ui/textRect";
import type { Sheet } from "./flow";
import { COL, type Block, type Plate } from "./plate";
import type { Stage } from "./stage";
import { besides, walk, type Dir } from "./useNav";
import type { Pilot } from "./usePilot";

type Box<T> = { current: T | null };
interface Asked extends Pick<MapProps, "domainId" | "selected" | "onSelect" | "onSubject" | "expose"> {
  world: World | null;
  plate: Plate;
  sheet: Sheet | undefined;
  /** the chosen leaf shows its cards */
  opened: boolean;
  setOpened: (on: boolean) => void;
  setCursor: (next: (c: string | null) => string | null) => void;
}

export function useHandle(stage: Box<Stage>, tree: Box<HTMLElement>, fold: Box<HTMLElement>, pilot: Pilot, asked: Asked): void {
  const { world, domainId, selected, onSelect, onSubject, expose, plate, sheet, opened, setOpened, setCursor } = asked;
  const arrow = useCallback(
    (dir: Dir, pan: boolean): boolean => {
      if (pan) {
        const by = 140;
        pilot.push(dir === "left" ? by : dir === "right" ? -by : 0, dir === "up" ? by : dir === "down" ? -by : 0);
        return true;
      }
      const rows = [...(fold.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
      const on = rows.findIndex((b) => b === document.activeElement);
      if (on >= 0) {
        if (dir === "left") tree.current?.focus({ preventScroll: true });
        else if (dir !== "right") rows[on + (dir === "down" ? 1 : -1)]?.focus();
        return true;
      }
      tree.current?.focus({ preventScroll: true });
      if (!domainId) return setCursor((c) => besides(plate, c, dir)?.id ?? c), true;
      const go = sheet && walk(sheet, selected, dir, opened);
      if (!go) return true;
      if ("open" in go) pilot.open(go.open);
      else if ("close" in go) setOpened(false);
      else if ("enter" in go) fold.current?.querySelector<HTMLButtonElement>("[data-read], [data-card]")?.focus();
      else if (go.node === null && !selected) onSubject(null);
      else onSelect(go.node);
      return true;
    },
    [pilot, tree, fold, domainId, plate, sheet, selected, opened, onSelect, onSubject, setOpened, setCursor],
  );

  useLayoutEffect(() => {
    const rectOf = (id: string, card?: string | null): DOMRect | null => {
      const s = stage.current;
      const at = tree.current?.getBoundingClientRect();
      if (!s || !at) return null;
      const placed = (r: { x: number; y: number; w: number; h: number } | null) =>
        r && r.x < s.size.w && r.y < s.size.h && r.x + r.w > 0 && r.y + r.h > 0 ? new DOMRect(at.x + r.x, at.y + r.y, r.w, r.h) : null;
      const block = (b: Block) => placed({ x: (b.x - s.view.x) * s.view.k, y: (b.y - s.view.y) * s.view.k, w: b.cols * COL * s.view.k, h: b.rows * s.view.k });
      if (!domainId) return plate.byId.has(id) ? (s.name(id, id) ?? block(plate.byId.get(id)!)) : null;
      if (card) {
        // its name in the opened leaf, else its mark
        const row = fold.current?.querySelector(`[data-card="${CSS.escape(card)}"]`);
        if (row) return textRect(row.lastElementChild);
        const mark = placed(s.mark(domainId, id, world?.names(id)?.findIndex((c) => c.id === card) ?? -1));
        if (mark) return mark;
      }
      // its name; far out, where names are not drawn, its row of marks
      const row = placed(s.rect(domainId, id));
      return row && (s.name(domainId, id) ?? row);
    };
    expose({ arrow, zoom: pilot.step, fit: pilot.fit, rectOf });
    return () => expose(null);
  }, [expose, arrow, pilot, stage, tree, fold, domainId, plate, world]);
}
