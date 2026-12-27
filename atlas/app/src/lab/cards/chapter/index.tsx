import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "preact/hooks";
import { cardLabel, rowLabel, sharedLead } from "../../../cards";
import { useCommands, useKernel, useL, useLog } from "../../kernel/hooks";
import type { Grade } from "../../kernel/journal";
import type { CardProps } from "../../kernel/protocol";
import { minutesOf } from "../../kernel/trail";
import { faceOf, ownLabels } from "../../ui/face";
import { Ending } from "./Ending";
import { MARK_KEYS } from "./Marks";
import { Opening } from "./Opening";
import { lengthOf, screenOn } from "./reading";
import { Section } from "./Section";
import { useAnswers } from "./useAnswers";
import { INSET, useReading } from "./useReading";
import { scrollerOf } from "../../ui/scroller";
import "./chapter.css";

/** The leaf as one text: an opening, every card in teaching order, an ending. */
export default function Chapter({ atlas, world, node, cards, current, onCurrent, next, onMap, expose }: CardProps) {
  const l = useL();
  const { journal } = useKernel();
  const log = useLog();
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  const faces = useMemo(() => cards.map(faceOf), [cards]);
  const labels = useMemo(() => ownLabels(faces), [faces]);
  const names = useMemo(() => {
    const whole = cards.map((c, i) => faces[i]!.title ?? faces[i]!.lead ?? cardLabel(c));
    const lead = sharedLead(whole);
    return whole.map((w) => rowLabel(w, lead));
  }, [cards, faces]);
  const { asking, setAsking, stance, isOpen, flip, marks } = useAnswers(cards, world.id, node, log);

  const onShare = useCallback(
    (shares: number[], ended: boolean[]) => {
      const fills = bar.current?.children;
      shares.forEach((s, i) => {
        const el = fills?.[i]?.firstElementChild as HTMLElement | null | undefined;
        if (el) el.style.transform = `scaleX(${s.toFixed(3)})`;
        if (ended[i] && isOpenRef.current(i)) journal.sawCard(cards[i]!.id);
      });
    },
    [cards, journal],
  );
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const { hold, jump, yOf, scrollBy, walk } = useReading({ root, first: cards[0]!.id, current, onCurrent, onShare });

  const setWays = useCallback((a: typeof asking) => (hold(), setAsking(a)), [hold, setAsking]);
  const grade = useCallback((id: string, g: Grade) => journal.grade(id, g, "grade"), [journal]);
  const at = Math.max(0, cards.findIndex((c) => c.id === current));

  const reveal = useCallback(() => {
    const el = root.current!;
    const height = scrollerOf(el).clientHeight;
    const gate = el.querySelector(`[data-card="${CSS.escape(current)}"] .chapter-gate`);
    const y = yOf(current) ?? 0;
    const gateY = gate ? gate.getBoundingClientRect().top - scrollerOf(el).getBoundingClientRect().top : null;
    if (gateY !== null && gateY >= 0 && gateY < height - 40) return flip(current, true), true;
    const waiting = cards.flatMap((c, i) => (isOpen(i) ? [] : [yOf(c.id) ?? y]));
    scrollBy(screenOn(height, waiting, INSET));
    return true;
  }, [cards, current, flip, isOpen, scrollBy, yOf]);

  // a layout effect: a second key in the same frame must meet the new card, not the last one
  useLayoutEffect(() => {
    expose({ anchor: () => (current === cards[0]!.id ? root.current!.querySelector<HTMLElement>(".chapter-open") : root.current!.querySelector<HTMLElement>(".is-here")), reveal, walk });
    return () => expose(null);
  }, [expose, reveal, walk, current, cards]);

  // the page takes the keyboard, so that the arrow and page keys scroll it from the first press
  useEffect(() => {
    if (!document.activeElement || document.activeElement === document.body) root.current?.focus({ preventScroll: true });
  }, []);

  const markable = isOpen(at) && (stance[at]!.kind !== "tell" || !!marks[current]);
  useCommands(
    () => [
      { id: "chapter-toggle", group: "read", name: { zh: "打开或收起这张的答案", en: "Open or close this answer" }, keys: ["e"], run: () => flip(current, !isOpen(at)) },
      { id: "chapter-all", group: "read", name: { zh: "直接看全部答案，或恢复提问", en: "Show all answers, or ask again" }, keys: ["shift+e"], run: () => setWays(asking === "none" ? "some" : "none") },
      ...([[1, "没想起来", "Missed"], [2, "一部分", "Partly"], [3, "想起来了", "Had it"]] as const).map(([g, zh, en]) => ({ id: `chapter-mark-${g}`, group: "read" as const, name: { zh, en }, keys: [MARK_KEYS[g]], when: () => markable, run: () => grade(current, g) })),
    ],
    [flip, current, isOpen, at, asking, setWays, markable, grade],
  );

  const items = cards.map((c, i) => ({ id: c.id, name: names[i]!, posture: stance[i]! }));
  return (
    <article class="chapter" ref={root} tabIndex={-1} aria-label={node.title}>
      <div class="chapter-bar" ref={bar} role="img" aria-label={l(`第 ${at + 1} 张，共 ${cards.length} 张`, `Card ${at + 1} of ${cards.length}`)}>
        {cards.map((c) => <i key={c.id} style={{ flexGrow: lengthOf(c) }}><b /></i>)}
      </div>
      <Opening world={world} node={node} minutes={minutesOf(cards)} items={items} asking={asking} setAsking={setWays} onJump={jump} />
      {cards.map((c, i) => (
        <Section key={c.id} atlas={atlas} card={c} face={faces[i]!} name={names[i]!} labels={labels[i]!} posture={stance[i]!} open={isOpen(i)} here={i === at} grade={marks[c.id] ?? null} lang={world.doc.lang} onOpen={flip} onGrade={grade} />
      ))}
      <Ending world={world} node={node} items={items} marks={marks} next={next} onMap={onMap} onJump={jump} />
    </article>
  );
}
