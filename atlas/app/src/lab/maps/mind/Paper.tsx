import { useL } from "../../kernel/hooks";
import { langTag } from "../../../context";
import type { TNode, Tree } from "../../../tree";
import type { At } from "./useMotion";
import { joint, MANY, tie, type Picture, type Placed } from "./layout";
import { GUTTER } from "./rows";
import { Rule } from "./Rule";
import { StopNo } from "../../ui/StopNo";
import { stopWords, type StopMark } from "../../ui/stops";
import type { Pane } from "./useScroll";

const itemId = (key: string) => `mind-${key.replace(/[^\w-]/g, "_")}`;
/** height of the words of each kind, whatever the rows */
const WORDS: Record<Placed["t"]["kind"], number> = { root: 34, subject: 21, branch: 21, leaf: 20, card: 21 };
const n = (v: number) => v.toLocaleString("en-US");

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
  /** the stop of the route on a title's line, its own or, when it is folded, one inside it */
  stopOf: (key: string) => StopMark | null;
  onPick: (p: Placed) => void;
  onKey: (e: KeyboardEvent) => void;
}

/** What is in the window, and nothing else: titles as elements, lines as one drawing behind them. */
export function Paper({ pic, at, pane, pad, cur, node, tree, lang, stopOf, onPick, onKey }: Props) {
  const l = useL();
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
            return <path key={s.p.t.key} class="mind-line" d={joint(from, { x: s.x - (card ? 4 : 0), y: card ? s.y - 7 : s.y, w: s.p.w + (card ? 8 : 0) }, s.p.side, GUTTER, s.p.size > MANY)} />;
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
        const stop = t.kind === "card" || (t.kind === "branch" && p.open) ? null : stopOf(t.key);
        const share = t.kind !== "card" && t.cards > 0 ? l(`学过 ${n(t.seen)} / ${n(t.cards)}`, `${n(t.seen)} of ${n(t.cards)} studied`) : "";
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
            title={share ? `${t.title}
${share}` : t.title}
            aria-label={[t.title, share, stop && l(stopWords(stop, "zh"), stopWords(stop, "en"))].filter(Boolean).join(", ")}
            style={{ transform: `translate(${round(x)}px,${round(y - 1 - WORDS[t.kind])}px)`, height: `${WORDS[t.kind]}px`, "--w": `${p.w}px` }}
            onClick={() => onPick(p)}
            onKeyDown={onKey}
          >
            <span>{p.said}</span>
            {t.cards > 0 && (t.kind === "root" ? <i>{share}</i> : (t.kind === "subject" || (t.kind === "branch" && !p.open)) && <i aria-hidden="true">{n(t.seen)} / {n(t.cards)}{stop && <StopNo of={stop} />}</i>)}
            {stop && (t.kind === "leaf" || p.open) && <StopNo of={stop} />}
          </div>
        );
      })}
    </div>
  );
}
const round = (v: number) => Math.round(v * 10) / 10;
