import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { cardLabel, rowLabel, sharedLead } from "../../../../cards";
import type { CardLine } from "../../../../contract";
import { cardSeen, summaryOf, type TNode } from "../../../../tree";
import { useL } from "../../../kernel/hooks";
import type { World } from "../../../kernel/protocol";
import type { Engine } from "../engine";
import type { Viewport } from "../view/camera";
import { planTray, scrollTo, type TrayPlan } from "../view/tray";
import { opening } from "./opening";

interface Props {
  world: World;
  node: TNode;
  /** how many cards the stack has, known before their names are */
  count: number;
  view: Viewport;
  touch: boolean;
  engine: Engine;
  /** the card read last, to come back to */
  last: string | null;
  quick: boolean;
  onPlan: (p: TrayPlan) => void;
  onRead: (card: string) => void;
  onClose: () => void;
}

/** The words on the lifted cards. The sheets under them are drawn by the scene, in the same boxes. */
export function Tray({ world, node, count, view, touch, engine, last, quick, onPlan, onRead, onClose }: Props) {
  const l = useL();
  const head = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [headH, setHeadH] = useState(0);
  /** the one card Tab stops at; the arrows go on from there */
  const [stop, setStop] = useState<number | null>(null);
  const cards: CardLine[] | null = world.names(node.id);
  const names = useMemo(() => {
    if (!cards) return Array.from({ length: count }, () => "");
    const all = cards.map((c) => cardLabel(c));
    const lead = sharedLead(all);
    return all.map((n) => rowLabel(n, lead));
  }, [cards, count]);
  const plan = useMemo(() => (headH ? planTray(view, headH, names, touch) : null), [view, headH, names, touch]);
  const summary = summaryOf(node);
  const studied = cards ? cards.filter((c) => cardSeen(node, c.id)).length : (node.seenIds?.size ?? 0);
  useLayoutEffect(() => setHeadH(head.current?.offsetHeight ?? 0), [node.id, view.w, world, count]);
  useLayoutEffect(() => {
    if (!plan) return;
    onPlan(plan);
    const at = cards?.findIndex((c) => c.id === last) ?? -1;
    if (list.current) list.current.scrollTop = at > 0 ? scrollTo(plan, at, 0) : 0;
    engine.hands.setScroll(list.current?.scrollTop ?? 0);
  }, [plan]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => world.warm(node.id), [node.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const text = world.cards(node.id);
  const tab = stop ?? Math.max(0, cards?.findIndex((c) => c.id === last) ?? 0);
  const front = Array.isArray(text) ? text[text.length - 1] : undefined;
  const box = plan?.tray;
  return (
    <section class={`stacks-tray${quick ? " is-quick" : ""}`} aria-labelledby="stacks-tray-name" style={box ? { transform: `translate(${box.x}px, ${box.y}px)`, width: `${box.w}px`, height: `${box.h}px` } : { visibility: "hidden", width: `${planTray(view, 0, [], touch).tray.w}px` }}>
      <header ref={head}>
        <h2 id="stacks-tray-name">{node.title}</h2>
        <button class="stacks-x" onClick={onClose} aria-label={l("放回去", "Put the cards back")}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" /></svg>
        </button>
        {summary && <p>{summary}</p>}
        <p class="stacks-count">{count ? l(`${count} 张，学过 ${studied} 张`, `${count} ${count === 1 ? "card" : "cards"}, ${studied} studied`) : l("这里还没有卡片。", "There are no cards here yet.")}</p>
      </header>
      {plan && plan.strips.length > 0 && (
        <ol
          ref={list}
          style={{ height: `${plan.list.h}px` }}
          onScroll={(e) => engine.hands.setScroll(e.currentTarget.scrollTop)}
          onPointerLeave={() => engine.hands.setOver(-1)}
        >
          {plan.strips.map((s, i) => {
            const c = cards?.[i];
            const seen = c ? cardSeen(node, c.id) : null;
            const isLast = i === plan.strips.length - 1;
            const more = isLast && front ? opening(front.q, names[i] ?? "") : "";
            return (
              <li key={i} style={{ height: `${isLast ? plan.face : s.h}px` }}>
                <button
                  data-card={i}
                  disabled={!c}
                  tabIndex={i === tab ? 0 : -1}
                  aria-current={c && c.id === last ? "true" : undefined}
                  onClick={() => c && onRead(c.id)}
                  onPointerEnter={(e) => e.pointerType !== "touch" && engine.hands.setOver(i)}
                  onFocus={() => (setStop(i), engine.hands.setOver(i))}
                  onBlur={() => engine.hands.setOver(-1)}
                >
                  <i aria-hidden="true">{i + 1}</i>
                  <b class={seen ? "is-seen" : ""} aria-hidden="true" />
                  <span>{names[i] || "\u00a0"}</span>
                  {seen && <span class="stacks-sr">{l("，学过", ", studied")}</span>}
                  {more && <em>{more}</em>}
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
