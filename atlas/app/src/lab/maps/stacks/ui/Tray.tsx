import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { cardLabel, rowLabel, sharedLead } from "../../../../cards";
import type { CardLine } from "../../../../contract";
import { cardSeen, summaryOf, type TNode } from "../../../../tree";
import { useL } from "../../../kernel/hooks";
import type { World } from "../../../kernel/protocol";
import type { Engine } from "../engine";
import type { Viewport } from "../view/camera";
import { linesOf } from "../view/text";
import { NAME_INSET, NAME_PX, planTray, pullOut, scrollTo, type TrayPlan } from "../view/tray";
import { questionOf, shortName } from "./words";

/** a question longer than this is a page, and is read as one */
const MOST_LINES = 11;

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
  /** filled with a function that scrolls the list to a card */
  reveal: { current: ((card: number) => void) | null };
  onPlan: (p: TrayPlan) => void;
  /** null: the group, from the card read last or its first one */
  onRead: (card: string | null) => void;
  onClose: () => void;
}

/** The words on the lifted cards. The sheets under them are drawn by the scene, in the same boxes. */
export function Tray({ world, node, count, view, touch, engine, last, reveal, onPlan, onRead, onClose }: Props) {
  const l = useL();
  const head = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [headH, setHeadH] = useState(0);
  /** the one card Tab stops at; the arrows go on from there */
  const [stop, setStop] = useState<number | null>(null);
  /** the card under the pointer or the focus: pulled out, with its whole question on it */
  const [out, setOut] = useState<number | null>(null);
  const [scroll, setScroll] = useState(0);
  const cards: CardLine[] | null = world.names(node.id);
  const names = useMemo(() => {
    if (!cards) return Array.from({ length: count }, () => "");
    const all = cards.map((c) => cardLabel(c));
    const lead = sharedLead(all);
    return all.map((n) => shortName(rowLabel(n, lead)));
  }, [cards, count]);
  const plan = useMemo(() => (headH ? planTray(view, headH, names, touch) : null), [view, headH, names, touch]);
  const scrolled = () => {
    const y = list.current?.scrollTop ?? 0;
    engine.hands.setScroll(y);
    setScroll(y);
  };
  const summary = summaryOf(node);
  const studied = cards ? cards.filter((c) => cardSeen(node, c.id)).length : (node.seenIds?.size ?? 0);
  useLayoutEffect(() => setHeadH(head.current?.offsetHeight ?? 0), [node.id, view.w, world, count]);
  useLayoutEffect(() => {
    if (!plan) return;
    onPlan(plan);
    const to = (at: number) => {
      if (list.current) list.current.scrollTop = at > 0 ? scrollTo(plan, at, 0) : 0;
      scrolled();
    };
    to(cards?.findIndex((c) => c.id === last) ?? -1);
    reveal.current = (at) => {
      to(at);
      setStop(at);
      // the keyboard comes back to the card that was read, not to the one it left from
      if (list.current?.contains(document.activeElement)) list.current.querySelector<HTMLElement>(`[data-card="${at}"]`)?.focus({ preventScroll: true });
    };
    return () => void (reveal.current = null);
  }, [plan]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => world.warm(node.id), [node.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const text = world.cards(node.id);
  const tab = stop ?? Math.max(0, cards?.findIndex((c) => c.id === last) ?? 0);
  const asks = useMemo(() => (Array.isArray(text) ? text.map((c) => questionOf(c.q)) : []), [text]);
  const lastCard = plan ? plan.strips.length - 1 : -1;
  const ask = out === null ? "" : (asks[out] ?? "");
  const pulled = useMemo(() => (plan && ask && out !== null && out !== lastCard ? pullOut(plan, out, scroll, Math.min(MOST_LINES, linesOf(ask, NAME_PX, plan.list.w - NAME_INSET))) : null), [plan, ask, out, scroll, lastCard]);
  useLayoutEffect(() => engine.hands.setOver(pulled && out !== null ? { card: out, box: pulled.box } : null), [engine, pulled, out]);
  const box = plan?.tray;
  const mark = (i: number) => {
    const c = cards?.[i];
    return (
      <>
        <i aria-hidden="true">{i + 1}</i>
        <b class={c && cardSeen(node, c.id) ? "is-seen" : ""} aria-hidden="true" />
      </>
    );
  };
  return (
    <section class="stacks-tray" aria-labelledby="stacks-tray-name" style={box ? { transform: `translate(${box.x}px, ${box.y}px)`, width: `${box.w}px`, height: `${box.h}px` } : { visibility: "hidden", width: `${planTray(view, 0, [], touch).tray.w}px` }}>
      <header ref={head}>
        <h2 id="stacks-tray-name">{node.title}</h2>
        <button class="stacks-x" onClick={onClose} aria-label={l("放回去", "Put the cards back")}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" /></svg>
        </button>
        {summary && <p>{summary}</p>}
        <div class="stacks-start">
          <p class="stacks-count">{count ? l(`${count} 张，学过 ${studied} 张`, `${count} ${count === 1 ? "card" : "cards"}, ${studied} studied`) : l("这里还没有卡片。", "There are no cards here yet.")}</p>
          {count > 0 && <button class="stacks-read" onClick={() => onRead(cards?.some((c) => c.id === last) ? last : null)}>{l("读这一组", "Read this group")}</button>}
        </div>
      </header>
      {plan && plan.strips.length > 0 && (
        <ol
          ref={list}
          style={{ height: `${plan.list.h}px` }}
          onScroll={scrolled}
          onPointerLeave={() => setOut(null)}
        >
          {plan.strips.map((s, i) => {
            const c = cards?.[i];
            const seen = c ? cardSeen(node, c.id) : null;
            // the last sheet lies open anyway, so it says all of its question
            const whole = i === lastCard ? asks[i] : "";
            const under = pulled && i >= pulled.from && i <= pulled.to;
            return (
              <li key={i} class={under ? `is-under${i === out ? " is-out" : ""}` : undefined} style={{ height: `${i === lastCard ? plan.face : s.h}px` }}>
                <button
                  data-card={i}
                  disabled={!c}
                  tabIndex={i === tab ? 0 : -1}
                  aria-current={c && c.id === last ? "true" : undefined}
                  onClick={() => c && onRead(c.id)}
                  onPointerEnter={(e) => e.pointerType !== "touch" && setOut(i)}
                  onFocus={() => (setStop(i), setOut(i))}
                  onBlur={() => setOut(null)}
                >
                  {mark(i)}
                  <span class={whole ? "is-whole" : undefined}>{whole || names[i] || "\u00a0"}</span>
                  {seen && <span class="stacks-sr">{l("，学过", ", studied")}</span>}
                </button>
              </li>
            );
          })}
        </ol>
      )}
      {pulled && out !== null && box && (
        <p class="stacks-ask" aria-hidden="true" style={{ transform: `translate(${pulled.box.x - box.x}px, ${pulled.box.y - box.y}px)`, width: `${pulled.box.w}px`, height: `${pulled.box.h}px` }}>
          {mark(out)}
          <span>{ask}</span>
        </p>
      )}
    </section>
  );
}
