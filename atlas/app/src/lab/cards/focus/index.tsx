import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { cardLabel } from "../../../cards";
import { useCommands, useKernel, useLog } from "../../kernel/hooks";
import type { Grade } from "../../kernel/journal";
import type { CardProps } from "../../kernel/protocol";
import { faceOf } from "../../ui/face";
import { Progress } from "../../ui/Progress";
import { Foot, MARKS } from "./Foot";
import { elsewhere, openedAt } from "../../kernel/since";
import { after, again, freshPass, marksOf, nextRound, type Pass } from "./pass";
import { Question } from "./Question";
import { Answer } from "./Answer";
import { Result } from "./Result";
import { Under } from "./Under";
import { useSwipe } from "./useSwipe";
import "./focus.css";
import { scrollerOf } from "../../ui/scroller";

const passes = new Map<string, Pass>(); // a look at the map does not end the pass

/** One card lying on the rest of its stack: the question, a few lines for your own answer, then theirs in their place. */
export default function Focus({ atlas, world, node, cards, current, onCurrent, onLeaf, prev, next, expose }: CardProps) {
  const { journal } = useKernel();
  const log = useLog();
  const root = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const key = `${world.id}/${node.id}`;
  const [pass, setPass] = useState<Pass>(() => {
    const had = passes.get(key);
    const now = journal.get();
    return had && had.since >= elsewhere(now, world.id, node.id) ? had : freshPass(openedAt(now, world.id, node.id));
  });
  const keep = useCallback((p: Pass) => (passes.set(key, p), setPass(p)), [key]);

  const i = Math.max(0, cards.findIndex((c) => c.id === current));
  const card = cards[i]!;
  const faces = useMemo(() => cards.map(faceOf), [cards]);
  const face = faces[i]!;
  const names = useMemo(() => cards.map((c, n) => faces[n]!.title ?? faces[n]!.lead ?? cardLabel(c)), [cards, faces]);
  const ids = useMemo(() => cards.map((c) => c.id), [cards]);
  // never kept here: a mark counts while the journal holds it, so an undo is seen at once
  const marks = useMemo(() => marksOf(ids, log.tries, pass), [ids, log.tries, pass]);
  const done = pass.done && ids.every((id) => marks[id]);
  const open = log.prefs.open || !!pass.opened[card.id] || !!marks[card.id];

  /** where the focus goes once the pressed button has been replaced: set by presses, not by keys */
  const land = useRef<"question" | "answer" | null>(null);
  useEffect(() => {
    if (land.current) root.current?.querySelector<HTMLElement>(land.current === "answer" ? ".focus-a" : "h1")?.focus({ preventScroll: true });
    land.current = null;
  });
  useEffect(() => {
    if (!document.activeElement || document.activeElement === document.body) root.current?.focus({ preventScroll: true });
  }, [done]);
  useLayoutEffect(() => void (scrollerOf(root.current!).scrollTop = 0), [card.id, done]);

  const show = useCallback(() => {
    journal.sawCard(card.id);
    keep({ ...pass, opened: { ...pass.opened, [card.id]: true } });
    // stacked pages: when the question fills the screen, bring the start of the answer up to where the eye is
    requestAnimationFrame(() => {
      const el = root.current;
      const a = el?.querySelector(".focus-a");
      if (!el || !a) return;
      const s = scrollerOf(el);
      const y = a.getBoundingClientRect().top - s.getBoundingClientRect().top;
      if (y > s.clientHeight * 0.55) s.scrollBy({ top: y - s.clientHeight * 0.25, behavior: atlas.still ? "instant" : "smooth" });
    });
  }, [keep, pass, card.id, atlas.still, journal]);

  const mark = useCallback(
    (g: Grade) => {
      journal.grade(card.id, g, "grade");
      const to = after(ids, marksOf(ids, journal.get().tries, pass), card.id);
      keep({ ...pass, opened: { ...pass.opened, [card.id]: true }, done: !to });
      if (to) onCurrent(to);
    },
    [journal, card.id, ids, keep, pass, onCurrent],
  );
  const restart = useCallback(
    (all: boolean) => {
      const still = all ? {} : again(marks);
      keep(nextRound(ids, journal.get().tries, pass, still));
      onCurrent(ids.find((id) => !still[id]) ?? ids[0]!);
    },
    [ids, journal, keep, marks, onCurrent, pass],
  );
  // J, K or a link while the result is up: back to the cards
  const shown = useRef(card.id);
  useEffect(() => {
    if (shown.current !== card.id && pass.done) keep({ ...pass, done: false });
    shown.current = card.id;
  }, [card.id, pass, keep]);

  const turn = useCallback(
    (dir: 1 | -1) => {
      const to = cards[i + dir];
      if (to) onCurrent(to.id);
      else if (dir === 1 ? next : prev) onLeaf((dir === 1 ? next : prev)!.id);
    },
    [cards, i, onCurrent, onLeaf, next, prev],
  );
  useSwipe(sheet, { hasPrev: i > 0 || !!prev, hasNext: i < cards.length - 1 || !!next, still: atlas.still, onTurn: turn });

  // a layout effect: a second key in the same frame must meet the new card, not the last one
  useLayoutEffect(() => {
    expose({
      anchor: () => root.current,
      reveal: () => {
        if (done) return false;
        if (!open) return show(), true;
        const s = scrollerOf(root.current!);
        s.scrollTop += Math.round(s.clientHeight * 0.8);
        return true;
      },
    });
    return () => expose(null);
  }, [expose, open, show, done]);

  useCommands(
    () => MARKS.map(({ g, key, name }) => ({ id: `focus-mark-${g}`, group: "read" as const, name, keys: [key], when: () => open && !done, run: () => mark(g) })),
    [open, done, mark],
  );

  // also for the card already named in the address, which the result covers
  const go = (id: string) => (pass.done && keep({ ...pass, done: false }), onCurrent(id));
  const progress = <Progress world={world} node={node} cards={cards} current={current} marks={marks} onGo={go} />;
  if (done)
    return (
      <>
      {progress}
      <article class="focus" ref={root} tabIndex={-1} aria-label={node.title}>
        <Result world={world} ids={ids} names={names} marks={marks} next={next} onCard={go} onAgain={restart} onLeaf={onLeaf} />
      </article>
      </>
    );
  return (
    <>
    {progress}
    <article class="focus" ref={root} tabIndex={-1} aria-label={node.title}>
      <div class="focus-table">
        <div class="focus-stack">
          <Under left={ids.slice(i + 1).map((id) => marks[id] ?? null)} />
          <div class="focus-sheet" ref={sheet}>
            <Question key={card.id} atlas={atlas} card={card} face={face} name={names[i]!} lang={world.doc.lang} />
            <Answer key={`${card.id}:a`} atlas={atlas} id={card.id} text={face.answer} lang={world.doc.lang} open={open} />
          </div>
        </div>
      </div>
      <Foot
        open={open}
        grade={marks[card.id] ?? null}
        prev={names[i - 1] ?? prev?.title ?? null}
        next={names[i + 1] ?? next?.title ?? null}
        onTurn={turn}
        onShow={() => ((land.current = "answer"), show())}
        onMark={(g) => ((land.current = "question"), mark(g))}
      />
    </article>
    </>
  );
}
