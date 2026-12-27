import type { Talk } from "../../kernel/journal";
import { langTag } from "../../../context";
import { summaryOf, type TNode } from "../../../tree";
import { useL } from "../../kernel/hooks";
import { Key } from "../../ui/Key";
import { Title } from "../../ui/Title";
import { usePartNames } from "./Pace";
import { clock, PARTS } from "./timing";

export const SHORT = 5;

interface Props {
  node: TNode;
  lang: string;
  count: number;
  /** what one answer should take to say on average, ms */
  each: number;
  /** what the same cards take to read, minutes: the number the route and the chapter give */
  reading: number;
  last: Talk | null;
  nameOf: (id: string) => string | null;
  onStart: (short: boolean) => void;
}

/** Before the first word: how much there is to say, how an answer is paced, and how it went last time. */
export function Ready({ node, lang, count, each, reading, last, nameOf, onStart }: Props) {
  const l = useL();
  const parts = usePartNames();
  const about = summaryOf(node);
  const speaking = Math.max(1, Math.round((each * count) / 60_000));
  const ends = PARTS.map((_, i) => PARTS.slice(0, i + 1).reduce((a, b) => a + b, 0) * each);
  const day = last && new Date(last.at).toLocaleDateString(l("zh-CN", "en"), { month: "long", day: "numeric" });
  const stuck = last?.missed.flatMap((id) => nameOf(id) ?? []) ?? [];
  return (
    <div class="talk-ready">
      <h1 lang={langTag(lang)}><Title of={node.title} /></h1>
      {about && <p class="talk-about" lang={langTag(lang)}>{about}</p>}
      <p>{l(`${count} 个问题，开口讲一遍大约 ${speaking} 分钟（读一遍是 ${reading} 分钟）。看到问题就开口，讲完再对答案。不录音。`, `${count} ${count === 1 ? "question" : "questions"}: about ${speaking} min to say aloud (reading them takes ${reading}). Start talking when you see one, then check the answer. Nothing is recorded.`)}</p>
      <section class="talk-plan" aria-label={l("一个回答的节奏", "The pace of an answer")}>
        <p>{l(`每个回答 ${clock(each)} 左右，分三段：`, `Each answer takes about ${clock(each)}, in three parts:`)}</p>
        <ol class="talk-parts">
          {parts.map((n, i) => <li key={i} style={{ flexGrow: PARTS[i as 0 | 1 | 2] }}><span>{n}</span><small>{l(`到 ${clock(ends[i]!)}`, `to ${clock(ends[i]!)}`)}</small></li>)}
        </ol>
      </section>
      {last && (
        <section class="talk-last">
          <h2>{last.missed.length ? l(`上次（${day}）卡在这 ${last.missed.length} 处`, `Last time, ${day}, you got stuck here`) : l(`上次（${day}）没有卡住`, `Last time, ${day}, you never got stuck`)}</h2>
          {stuck.length > 0 && <ul lang={langTag(lang)}>{stuck.map((n, i) => <li key={i}><Title of={n} /></li>)}</ul>}
          <p>{l(`讲了 ${last.asked.length} 题，用时 ${clock(last.ms)}。`, `${last.asked.length} ${last.asked.length === 1 ? "question" : "questions"} in ${clock(last.ms)}.`)}</p>
        </section>
      )}
      <div class="talk-row">
        <button class="btn talk-go" onClick={() => onStart(false)}>{count > SHORT ? l(`讲全部 ${count} 题`, `All ${count} questions`) : l("开始讲", "Start")}<Key of="space" /></button>
        {count > SHORT && <button class="btn" onClick={() => onStart(true)}>{l(`只讲最该练的 ${SHORT} 题`, `Only the ${SHORT} you need most`)}</button>}
      </div>
    </div>
  );
}
