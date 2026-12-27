import { useLayoutEffect, useRef } from "preact/hooks";
import { useL } from "../../../kernel/hooks";
import type { Engine } from "../engine";
import type { Table } from "../table/table";
import type { Viewport } from "../view/camera";

/** Zoom, and what the paper means (left out when it is `tight` beside the tray). No names are written under it. */
export function Controls({ engine, view, table, folded, tight }: { engine: Engine; view: Viewport; table: Table; folded: boolean; tight: boolean }) {
  const l = useL();
  const box = useRef<HTMLDivElement>(null);
  const weak = table.subjects.some((s) => s.layout?.stacks.some((k) => k.weak));
  const empty = table.subjects.some((s) => s.layout?.stacks.some((k) => !k.cards));
  useLayoutEffect(() => {
    const el = box.current;
    engine.setTaken("controls", el && !folded ? [{ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }] : []);
  }, [engine, view, weak, empty, folded, tight, l]);
  const icon = (d: string) => (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path d={d} />
    </svg>
  );
  return (
    <div class="stacks-controls" ref={box} hidden={folded}>
      <div class="stacks-zoom" role="group" aria-label={l("缩放", "Zoom")}>
        <button onClick={() => engine.drive.nudge(1.5, 0, 0)} aria-label={l("放大", "Zoom in")}>{icon("M8 3v10M3 8h10")}</button>
        <button onClick={() => engine.drive.nudge(1 / 1.5, 0, 0)} aria-label={l("缩小", "Zoom out")}>{icon("M3 8h10")}</button>
        <button onClick={() => engine.drive.goWhole()} aria-label={l("看全图", "Fit the whole map")}>{icon("M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3")}</button>
      </div>
      <ul class="stacks-key" hidden={tight} aria-label={l("图例", "Key")}>
        <li><i class="is-plain" />{l("一张纸是一张卡", "A sheet is a card")}</li>
        <li><i class="is-seen" />{l("学过", "Studied")}</li>
        {weak && <li><i class="is-weak" />{l("记不牢", "Weak")}</li>}
        {empty && <li><i class="is-empty" />{l("还没有卡", "No cards yet")}</li>}
      </ul>
    </div>
  );
}
