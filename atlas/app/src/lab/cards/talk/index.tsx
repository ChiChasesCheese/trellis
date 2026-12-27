import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "preact/hooks";
import { cardLabel } from "../../../cards";
import { useCommands, useKernel, useLog } from "../../kernel/hooks";
import type { CardProps } from "../../kernel/protocol";
import { Ask } from "./Ask";
import { faceOf } from "./face";
import { targetOf } from "./timing";
import { Ready, SHORT } from "./Ready";
import { check, end, judge, note, ready, shortPlan, start, toTalk, type Session } from "./session";
import { Summary } from "./Summary";
import { useSession } from "./useSession";
import "./talk.css";

function scrollerOf(el: Element): HTMLElement {
  for (let p = el.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  return document.documentElement;
}

/** Interview rehearsal: question, speak, check, next; at the end, this time beside the last ones. */
export default function TalkStage({ atlas, world, node, cards, current, onCurrent, onLeaf, next, expose }: CardProps) {
  const { journal } = useKernel();
  const log = useLog();
  const root = useRef<HTMLElement>(null);
  const notes = useRef<HTMLTextAreaElement>(null);
  const { s, update, toggle } = useSession(node.id, cards, current, onCurrent);

  const faces = useMemo(() => cards.map(faceOf), [cards]);
  const names = useMemo(() => cards.map((c, i) => faces[i]!.title ?? faces[i]!.lead ?? cardLabel(c)), [cards, faces]);
  const ids = useMemo(() => cards.map((c) => c.id), [cards]);
  const talks = useMemo(() => log.talks.filter((t) => t.node === node.id && t.domain === world.id), [log.talks, node.id, world.id]);
  const i = Math.max(0, ids.indexOf(s.phase === "ready" ? current : s.card));

  const begin = useCallback(
    (plan: string[]) => {
      update((x, now) => start(x, plan, now));
      onCurrent(plan[0]!);
    },
    [update, onCurrent],
  );
  /** the one place a rehearsal is written down: when it reaches its summary */
  const finish = useCallback(
    (f: (x: Session, now: number) => Session) => {
      const after = update(f);
      if (after.phase === "sum") journal.talk(toTalk(after, { node: node.id, domain: world.id, now: Date.now() }, (id) => names[ids.indexOf(id)] ?? id));
    },
    [update, journal, node.id, world.id, names, ids],
  );
  const onCheck = useCallback(() => update(check), [update]);
  const onJudge = useCallback((stuck: boolean) => finish((x, now) => judge(x, stuck, now)), [finish]);

  useLayoutEffect(() => void (scrollerOf(root.current!).scrollTop = 0), [s.card, s.phase === "sum"]); // eslint-disable-line react-hooks/exhaustive-deps
  // each step replaces the button that led to it: the focus moves on to what is now being asked or shown
  const step = `${s.phase}/${s.card}`;
  const seen = useRef(step);
  useEffect(() => {
    if (seen.current !== step && s.phase !== "sum") root.current?.querySelector<HTMLElement>(s.phase === "check" ? ".talk-answer" : "h1")?.focus({ preventScroll: true });
    else if (!document.activeElement || document.activeElement === document.body) root.current?.focus({ preventScroll: true });
    seen.current = step;
  }, [step, s.phase]);

  // a layout effect: a second key in the same frame must meet the new card, not the last one
  useLayoutEffect(() => {
    expose({
      anchor: () => root.current,
      reveal: () => {
        if (s.phase === "ready") return begin(ids), true;
        if (s.phase === "say") return onCheck(), true;
        const box = scrollerOf(root.current!);
        box.scrollTop += Math.round(box.clientHeight * 0.8);
        return true;
      },
    });
    return () => expose(null);
  }, [expose, s.phase, begin, ids, onCheck]);

  useCommands(
    () => [
      { id: "talk-stuck", group: "read", name: { zh: "卡住了", en: "Got stuck" }, keys: ["u"], when: () => s.phase === "check", run: () => onJudge(true) },
      { id: "talk-flowed", group: "read", name: { zh: "讲顺了", en: "It flowed" }, keys: ["o"], when: () => s.phase === "check", run: () => onJudge(false) },
      { id: "talk-pause", group: "read", name: { zh: "暂停或继续计时", en: "Pause or resume the time" }, keys: ["."], when: () => s.phase === "say", run: () => void toggle() },
      { id: "talk-note", group: "read", name: { zh: "记几个词", en: "Jot a few words" }, keys: ["n"], when: () => s.phase === "say", run: () => notes.current?.focus() },
    ],
    [s.phase, onJudge, toggle],
  );

  return (
    <article class={`talk talk--${s.phase}`} ref={root} tabIndex={-1} aria-label={node.title}>
      {s.phase === "ready" ? (
        <Ready node={node} lang={world.doc.lang} count={cards.length} minutes={Math.max(1, Math.round(faces.reduce((a, f) => a + targetOf(f.answer), 0) / 60_000))} last={talks.at(-1) ?? null} onStart={(short) => begin(short ? shortPlan(ids, SHORT, talks.at(-1)?.missed ?? [], (id) => (log.tries[id]?.g ?? 1) < 3) : ids)} />
      ) : s.phase === "sum" ? (
        <Summary s={s} ids={ids} names={names} lang={world.doc.lang} before={talks.slice(0, -1)} next={next} onAgain={(plan) => plan ? begin(ids.filter((id) => plan.includes(id))) : update(() => ready(ids[0]!))} onLeaf={onLeaf} />
      ) : (
        <Ask key={s.card} atlas={atlas} card={cards[i]!} face={faces[i]!} name={names[i]!} lang={world.doc.lang} s={s} notes={notes} onNote={(t) => update((x) => note(x, t))} onToggle={toggle} onCheck={onCheck} onJudge={onJudge} onEnd={() => finish(end)} />
      )}
    </article>
  );
}
