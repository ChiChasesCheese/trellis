import type { RefObject } from "preact";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { Lang } from "../../../contract";
import { ownCards } from "../../../cards";
import type { TNode, Tree } from "../../../tree";
import { markOf, type LensId } from "./lens";
import { readSkin } from "./skin";

/** The whole subject down the right edge, one hair a leaf. Slide a thumb along it to go anywhere; the branch is named. */
export function Spine({ tree, lens, skin, list, lang }: { tree: Tree; lens: LensId; skin: string; list: RefObject<HTMLDivElement | null>; lang: Lang }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [held, setHeld] = useState<{ y: number; n: TNode } | null>(null);
  const rows = useMemo(() => {
    const out: { n: TNode; root: TNode }[] = [];
    const walk = (n: TNode, root: TNode) => (out.push({ n, root }), n.kids.forEach((k) => walk(k, root)));
    tree.roots.forEach((r) => walk(r, r));
    return out;
  }, [tree]);

  useEffect(() => {
    const c = canvas.current!;
    const draw = () => {
      const g = c.getContext("2d");
      if (!g || !c.clientHeight) return;
      const dpr = Math.min(3, devicePixelRatio || 1);
      const [w, h] = [c.clientWidth, c.clientHeight];
      c.width = w * dpr;
      c.height = h * dpr;
      g.scale(dpr, dpr);
      const s = readSkin(c);
      const step = h / rows.length;
      rows.forEach(({ n }, i) => {
        const cards = ownCards(n);
        const mark = markOf(lens, { n, x: 0, y: 0, h: 1, cards, seen: n.seen?.length ?? n.studied, head: 0, echo: false, span: 1, i });
        const lit = mark !== "slot" && (lens !== "studied" || !!n.studied);
        g.fillStyle = n.level === 0 ? s.rule : lit ? s.marks[mark] : s.marks.slot;
        const wide = n.level === 0 ? 16 : Math.min(16, 3 + cards * 1.3);
        g.fillRect(w - 6 - wide, i * step, wide, n.level === 0 ? 1.5 : Math.max(0.6, Math.min(3, step * 0.6)));
      });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(c);
    return () => ro.disconnect();
  }, [rows, lens, skin]);

  // what the list shows now, as a stretch of the spine
  const here = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = list.current;
    if (!box) return;
    const on = () => {
      const h = canvas.current?.clientHeight ?? 0;
      const all = Math.max(1, box.scrollHeight);
      if (!here.current) return;
      here.current.style.height = `${Math.max(12, (box.clientHeight / all) * h)}px`;
      here.current.style.transform = `translateY(${(box.scrollTop / all) * h}px)`;
    };
    on();
    box.addEventListener("scroll", on, { passive: true });
    return () => box.removeEventListener("scroll", on);
  }, [list, rows]);

  const go = (e: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    const y = Math.min(r.height - 1, Math.max(0, e.clientY - r.top));
    const hit = rows[Math.floor((y / r.height) * rows.length)];
    const box = list.current;
    if (!hit || !box) return;
    setHeld({ y, n: hit.n.level === 0 ? hit.n : hit.root });
    const el = box.querySelector(`[data-id="${CSS.escape(hit.n.id)}"]`);
    if (el) box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight * 0.3;
  };
  return (
    <div
      class="shelves-spine"
      aria-hidden="true"
      title={lang === "en" ? "Slide to move through the subject" : "上下滑动，在整个学科里移动"}
      onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), go(e))}
      onPointerMove={(e) => held && go(e)}
      onPointerUp={() => setHeld(null)}
      onPointerCancel={() => setHeld(null)}
    >
      <canvas ref={canvas} />
      <i ref={here} />
      {held && <b style={{ transform: `translateY(${Math.round(held.y)}px)` }}>{held.n.title}</b>}
    </div>
  );
}
