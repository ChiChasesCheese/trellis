import type { Talk } from "../../kernel/journal";
import { langTag } from "../../../context";
import { summaryOf, type TNode } from "../../../tree";
import { useL } from "../../kernel/hooks";
import { Key } from "../../ui/Key";
import { runs } from "./face";

export const Title = ({ of }: { of: string }) => <>{runs(of).map((r, i) => (r.code ? <code key={i}>{r.text}</code> : r.text))}</>;
export const SHORT = 5;

interface Props {
  node: TNode;
  lang: string;
  count: number;
  minutes: number;
  last: Talk | null;
  onStart: (short: boolean) => void;
}

export function Ready({ node, lang, count, minutes, last, onStart }: Props) {
  const l = useL();
  const about = summaryOf(node);
  const day = last && new Date(last.at).toLocaleDateString(l("zh-CN", "en"), { month: "long", day: "numeric" });
  return (
    <div class="talk-ready">
      <h1 lang={langTag(lang)}><Title of={node.title} /></h1>
      {about && <p class="talk-about" lang={langTag(lang)}>{about}</p>}
      <p>{l(`${count} 个问题，全讲一遍大约 ${minutes} 分钟。看到问题就开口，讲完再对答案。不录音。`, `${count} ${count === 1 ? "question" : "questions"}, about ${minutes} min to say in full. Start talking when you see one, then check the answer. Nothing is recorded.`)}</p>
      {last && <p>{last.missed.length ? l(`${day}讲过一遍，卡住 ${last.missed.length} 处。`, `Last time, ${day}, you got stuck ${last.missed.length === 1 ? "once" : `${last.missed.length} times`}.`) : l(`${day}讲过一遍，没有卡住。`, `Last time, ${day}, you never got stuck.`)}</p>}
      <div class="talk-row">
        <button class="btn talk-go" onClick={() => onStart(false)}>{count > SHORT ? l(`讲全部 ${count} 题`, `All ${count} questions`) : l("开始讲", "Start")}<Key of="space" /></button>
        {count > SHORT && <button class="btn" onClick={() => onStart(true)}>{l(`只讲最该练的 ${SHORT} 题`, `Only the ${SHORT} you need most`)}</button>}
      </div>
    </div>
  );
}
