import { langTag } from "../../../context";
import type { TNode, Tree } from "../../../tree";
import type { At } from "./useMotion";
import { joint, TALL, tie, type Picture, type Placed } from "./layout";
import type { Pane } from "./useScroll";

export const GUTTER = 52;
/** a leaf's cards are drawn one by one along its line */
const MARK = 16;
const itemId = (key: string) => `mind-${key.replace(/[^\w-]/g, "_")}`;

/** The rule a title stands on: a leaf's is made of its cards, a subject's shows its studied share, a branch's is plain. */
function Rule({ p, x, y }: { p: Placed; x: number; y: number }) {
  const { t } = p;
  if (t.kind === "card" || t.kind === "root") return null;
  if (t.kind !== "leaf" || !t.cards)
    return (
      <>
        <path class="mind-line" d={`M${x} ${y}h${p.w}`} stroke-dasharray={t.kind === "leaf" ? "3 3" : undefined} />
        {t.kind === "subject" && t.seen > 0 && <path class="mind-seen" d={`M${x} ${y}h${Math.max(2, (p.w * t.seen) / t.cards)}`} />}
      </>
    );
  const step = Math.min(MARK, p.w / t.cards);
  const run = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => `M${x + (from + i) * step} ${y}h${step - 2}`).join("");
  return (
    <>
      <path class="mind-line" d={`M${x + t.cards * step} ${y}H${x + p.w}`} />
      {t.seen < t.cards && <path class="mind-slot" d={run(t.seen, t.cards)} />}
      {t.seen > 0 && <path class="mind-seen" d={run(0, t.seen)} />}
    </>
  );
}

interface Props {
  pic: Picture;
  at: At;
  pane: Pane;
  pad: { x: number; y: number };
  cur: string;
  /** the node the keys are at: a card's is its leaf */
  node: TNode | null;
  tree: Tree | null;
  lang: string;
  onPick: (p: Placed) => void;
  onKey: (e: KeyboardEvent) => void;
}

/** What is in the window, and nothing else: titles as elements, lines as one drawing behind them. */
export function Paper({ pic, at, pane, pad, cur, node, tree, lang, onPick, onKey }: Props) {
  const MARGIN = 160;
  const seen = (y: number) => y > pane.top - MARGIN && y < pane.top + pane.h + MARGIN;
  const spots = pic.items.map((p) => ({ p, ...at(p) }));
  const spot = new Map(spots.map((s) => [s.p, s]));
  const shown = spots.filter((s) => seen(s.y) || s.p.t.key === cur);
  const joints = spots.filter((s) => {
    const q = s.p.parent && spot.get(s.p.parent);
    return q && (seen(s.y) || seen(q.y) || s.y < pane.top !== q.y < pane.top);
  });
  const at0 = node && pic.byKey.get(node.id);
  const here = at0 && spot.get(at0);
  // a prerequisite inside a folded branch is shown by that branch
  const near = (id: string) => {
    for (let n = tree?.byId.get(id); n; n = n.parent ? tree!.byId.get(n.parent) : undefined) {
      const q = pic.byKey.get(n.id);
      if (q) return spot.get(q)!;
    }
    return null;
  };
  const ties = (ids: readonly string[] | null | undefined, cls: string) =>
    here &&
    (ids ?? []).map((id) => {
      const q = near(id);
      return q && q !== here ? <path key={cls + id} class={cls} d={tie({ ...here.p, x: here.x, y: here.y }, { ...q.p, x: q.x, y: q.y })} /> : null;
    });
  const w = pic.w + pad.x * 2;
  const h = pic.h + pad.y * 2;
  return (
    <div class="mind-paper" role="tree" aria-label={pic.items[0]!.t.title} style={{ width: `${w}px`, height: `${h}px` }}>
      <svg width={w} height={h} aria-hidden="true">
        <g>
          {joints.map((s) => {
            const q = spot.get(s.p.parent!)!;
            const root = q.p.t.kind === "root";
            const card = s.p.t.kind === "card";
            const from = { x: q.x - (root ? 10 : 0), y: root ? q.y - 11 : q.y, w: q.p.w + (root ? 20 : 0) };
            return <path key={s.p.t.key} class="mind-line" d={joint(from, { x: s.x - (card ? 4 : 0), y: card ? s.y - 7 : s.y, w: s.p.w + (card ? 8 : 0) }, s.p.side, GUTTER)} />;
          })}
          {shown.map((s) => (
            <Rule key={s.p.t.key} p={s.p} x={s.x} y={s.y} />
          ))}
          {ties(node?.requires, "mind-tie")}
          {ties(node?.required_by, "mind-tie is-after")}
        </g>
      </svg>
      {shown.map(({ p, x, y }) => {
        const { t } = p;
        return (
          <div
            key={t.key}
            id={itemId(t.key)}
            role="treeitem"
            data-key={t.key}
            class={`mind-t is-${t.kind}${p.side === -1 ? " is-left" : ""}${t.kind === "card" && t.seen ? " is-seen" : ""}`}
            tabIndex={t.key === cur ? 0 : -1}
            aria-level={p.depth + 1}
            aria-setsize={p.size}
            aria-posinset={p.pos}
            aria-expanded={t.count ? p.open : undefined}
            aria-selected={t.key === cur}
            lang={t.key === "root" ? undefined : langTag(lang)}
            title={t.title}
            style={{ transform: `translate(${(x + (p.side === -1 ? p.w : 0)).toFixed(1)}px,${(y - TALL[t.kind] + 6).toFixed(1)}px)${p.side === -1 ? " translateX(-100%)" : ""}`, height: `${TALL[t.kind] - 7}px`, "--w": `${p.w}px` }}
            onClick={() => onPick(p)}
            onKeyDown={onKey}
          >
            <span>{t.title}</span>
            {((t.count > 0 && !p.open) || t.kind === "subject") && <i aria-hidden="true">{t.count || t.cards.toLocaleString("en-US")}</i>}
          </div>
        );
      })}
    </div>
  );
}
