import { useEffect, useRef } from "preact/hooks";
import type { Talk } from "../../kernel/journal";
import { langTag } from "../../../context";
import type { TNode } from "../../../tree";
import { useL } from "../../kernel/hooks";
import { Key } from "../../ui/Key";
import { clock } from "./timing";
import { Title } from "../../ui/Title";
import { total, type Session } from "./session";

interface Props {
  s: Session;
  ids: string[];
  names: string[];
  lang: string;
  /** earlier rehearsals of this leaf, oldest first */
  before: Talk[];
  next: TNode | null;
  /** null: all of them */
  onAgain: (plan: string[] | null) => void;
  onLeaf: (id: string) => void;
}
const COLUMNS = 4;

/** Then and now: one row per question, one column per rehearsal, a cross where it got stuck. */
export function Summary({ s, ids, names, lang, before, next, onAgain, onLeaf }: Props) {
  const l = useL();
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus({ preventScroll: true }), []);
  const done = ids.filter((id) => id in s.laps);
  const past = before.slice(-COLUMNS);
  const last = past.at(-1);
  const day = (t: number) => new Date(t).toLocaleDateString(l("zh-CN", "en"), { month: "numeric", day: "numeric" });
  const n = s.stuck.length;
  return (
    <div class="talk-sum">
      <h1 ref={head} tabIndex={-1}>{n === 0 ? l("一处都没卡住", "You never got stuck") : l(`${done.length} 题里卡住 ${n} 题`, `Stuck on ${n} of ${done.length}`)}</h1>
      <p>
        {l(`一共讲了 ${clock(total(s))}。`, `You spoke for ${clock(total(s))}.`)}{" "}
        {last && l(`上次讲了 ${clock(last.ms)}，卡住 ${last.missed.length} 题。`, `Last time: ${clock(last.ms)}, stuck on ${last.missed.length}.`)}
      </p>
      <table>
        <thead>
          <tr><th scope="col">{l("问题", "Question")}</th>{past.map((t) => <th scope="col" key={t.at}>{day(t.at)}</th>)}<th scope="col">{l("这次", "Now")}</th><th scope="col">{l("用时", "Time")}</th></tr>
        </thead>
        <tbody>
          {done.map((id) => (
            <tr key={id}>
              <th scope="row" lang={langTag(lang)}><Title of={names[ids.indexOf(id)]!} /></th>
              {past.map((t) => <td key={t.at}>{t.missed.includes(id) ? <Stuck /> : !t.asked.includes(id) && <span class="talk-not">{l("没讲", "not asked")}</span>}</td>)}
              <td>{s.stuck.includes(id) ? <Stuck now /> : null}</td>
              <td>{clock(s.laps[id]!)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p class="talk-key"><Stuck />{l(past.length ? "卡住了。空着的是没卡住。" : "卡住了。下次讲完，会和这次并排放在这里。", past.length ? "stuck. Blank means it went well." : "stuck. Your next rehearsal will appear beside this one.")}</p>
      <div class="talk-row">
        {n > 0 && n < done.length && <button class="btn" onClick={() => onAgain([...s.stuck])}>{l(`只讲卡住的 ${n} 题`, n === 1 ? "Only the one that stuck" : `Only the ${n} that stuck`)}</button>}
        <button class="btn" onClick={() => onAgain(null)}>{l("再讲一遍", "Say it all again")}</button>
        {next && <button class="btn" onClick={() => onLeaf(next.id)}>{l("下一组：", "Next: ")}<Title of={next.title} /><Key of="]" /></button>}
      </div>
    </div>
  );
}

function Stuck({ now = false }: { now?: boolean }) {
  const l = useL();
  return <svg class={`talk-x${now ? " is-now" : ""}`} viewBox="0 0 10 10" role="img" aria-label={l("卡住了", "Stuck")}><path d="M1 1l8 8M9 1l-8 8" /></svg>;
}
