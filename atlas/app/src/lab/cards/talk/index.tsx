import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "preact/hooks";
import { cardLabel } from "../../../cards";
import { useCommands, useKernel, useL, useLog } from "../../kernel/hooks";
import type { CardProps } from "../../kernel/protocol";
import { minutesOf } from "../../kernel/trail";
import { Ask } from "./Ask";
import { faceOf } from "../../ui/face";
import { Progress } from "../../ui/Progress";
import { targetOf } from "./timing";
import { Ready, SHORT } from "./Ready";
import { check, end, judge, marksOf, note, ready, reopen, shortPlan, start, toTalk, type Session } from "./session";
import { Summary } from "./Summary";
import { useSession } from "./useSession";
import "./talk.css";
import { scrollerOf } from "../../ui/scroller";

/** Interview rehearsal: question, speak, check, next; at the end, this time beside the last ones. */
export default function TalkStage({ atlas, world, node, cards, current, onCurrent, onLeaf, next, expose }: CardProps) {
  const l = useL();
  const { journal, toast } = useKernel();
  const log = useLog();
  const root = useRef<HTMLElement>(null);
  const notes = useRef<HTMLTextAreaElement>(null);
  const { s, update, toggle } = useSession(`${world.id}/${node.id}`, cards, current, onCurrent);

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
      const at = Date.now();
      const after = update((x, now) => {
        const y = f(x, now);
        return y.phase === "sum" ? { ...y, saved: at } : y;
      });
      if (after.phase !== "sum") return;
      journal.talk(toTalk(after, { node: node.id, domain: world.id, now: at }, (id) => names[ids.indexOf(id)] ?? id), "talk");
      toast(l("这一遍记下了", "This rehearsal is kept"), true);
    },
    [update, journal, toast, l, node.id, world.id, names, ids],
  );
  // the summary stands on its record: when that is undone, the rehearsal is open again where it was
  useEffect(() => {
    if (s.phase === "sum" && !journal.get().talks.some((t) => t.at === s.saved && t.node === node.id && t.domain === world.id)) update(reopen);
  }, [s.phase, s.saved, log.talks, journal, node.id, world.id, update]);
  const onCheck = useCallback(() => (journal.sawCard(s.card), void update(check)), [update, journal, s.card]);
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

  const marks = useMemo(() => marksOf(s), [s]);
  return (
    <>
    <Progress world={world} node={node} cards={cards} current={s.phase === "ready" ? current : s.card} marks={marks} onGo={(id) => (s.phase === "sum" && update(() => ready(id)), onCurrent(id))} />
    <article class={`talk talk--${s.phase}`} ref={root} tabIndex={-1} aria-label={node.title}>
      {s.phase === "ready" ? (
        <Ready node={node} lang={world.doc.lang} count={cards.length} each={faces.reduce((a, f) => a + targetOf(f.answer), 0) / faces.length} reading={minutesOf(cards)} last={talks.at(-1) ?? null} nameOf={(id) => names[ids.indexOf(id)] ?? null} onStart={(short) => begin(short ? shortPlan(ids, SHORT, talks.at(-1)?.missed ?? [], (id) => (log.tries[id]?.g ?? 1) < 3) : ids)} />
      ) : s.phase === "sum" ? (
        <Summary s={s} ids={ids} names={names} lang={world.doc.lang} before={talks.filter((t) => t.at !== s.saved)} next={next} onAgain={(plan) => plan ? begin(ids.filter((id) => plan.includes(id))) : update(() => ready(ids[0]!))} onLeaf={onLeaf} />
      ) : (
        <Ask key={s.card} atlas={atlas} card={cards[i]!} face={faces[i]!} name={names[i]!} lang={world.doc.lang} part={s.plan.length < cards.length} s={s} notes={notes} onNote={(t) => update((x) => note(x, t))} onToggle={toggle} onCheck={onCheck} onJudge={onJudge} onEnd={() => finish(end)} />
      )}
    </article>
    </>
  );
}
