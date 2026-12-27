import structure from "virtual:lab-structure";
import type { ComponentChildren } from "preact";
import { useL } from "../../kernel/hooks";
import type { Atlas } from "../../kernel/protocol";
import { Source } from "../Source";
import type { Quote } from "../structure";
import { Drawing } from "./Drawing";
import { Escapes } from "./Escapes";
import { Width } from "./Width";
import "./replay.css";

interface CaseProps {
  title: string;
  what: string;
  learnt: string;
  was: string;
  now: string;
  proof: Quote;
  children: ComponentChildren;
}
function Case({ title, what, learnt, was, now, proof, children }: CaseProps) {
  return (
    <article class="making-case">
      <div>
        <h3>{title}</h3>
        <p>{what}</p>
        <p>{learnt}</p>
      </div>
      <div>
        {children}
        <pre class="making-diff" tabIndex={0}><del>{was}</del>{"\n"}<ins>{now}</ins></pre>
        <p><Source file={proof.file} line={proof.line} /></p>
      </div>
    </article>
  );
}

/** Three mistakes the checks found, each run again here: the old way on the left, the present one on the right. */
export function Replays({ atlas }: { atlas: Atlas }) {
  const l = useL();
  const q = structure.quotes;
  return (
    <section class="making-sec">
      <h2>{l("三个错，重放一遍", "Three mistakes, replayed")}</h2>
      <Case
        title={l("第二下 Esc 用了旧状态", "The second Esc acted on the old state")}
        what={l("卡片上开着面板，快速按两次 Esc：第一下关面板，第二下该退回地图。原来命令在绘制之后才更新，第二下碰到的还是旧命令，又去关了一次面板。", "A panel is open over a card. Of two quick Escapes the first closes the panel and the second should go back to the map. Commands used to be updated after the paint, so the second key met the old command and closed the panel again.")}
        learnt={l("命令改在绘制之前登记，另有一条测试连按两次。", "Commands are now registered before the paint, and a test presses twice.")}
        was="useEffect(() => commands.add(make()), [commands, ...deps]);"
        now={q.keys.code}
        proof={q.twice}
      >
        <Escapes />
      </Case>
      <Case
        title={l("一行长标题撑宽了整页", "One long title made the whole page wider")}
        what={l("网格只写了行高，没写列宽，列就跟着最长的一行走。在手机上，整页都能左右滑动。", "The grid named its rows and not its column, so the column followed the longest line. On a phone the whole page slid sideways.")}
        learnt={l("这是做阅读零件的智能体发现的，可它自己的手机截图带着一个临时补丁，看不出问题。合并之后又重新截了一遍。", "The agent building the readers found it, but its own phone screenshots carried a temporary patch and did not show it. They were taken again on the merged version.")}
        was="#app { height: 100dvh; display: grid; grid-template-rows: auto 1fr; }"
        now={q.width.code}
        proof={q.width}
      >
        <Width />
      </Case>
      <Case
        title={l("图还在，颜色没了", "The drawings lost their colours")}
        what={l("卡片里的图用 style 上色，页面出于安全去掉所有 style。下面是同一张图的两种写法，都经过这个网站的清洗函数。", "Drawings on cards were coloured with style, and the page removes every style for safety. Below, one drawing written in two ways, both passed through this site's sanitiser.")}
        learnt={l("安全规则没有放宽，改的是导出：颜色写成属性再发出来。", "The safety rule stayed. The export changed: it writes the colours as attributes.")}
        was={'<rect style="fill:var(--chip);stroke:var(--accent)">'}
        now={'<rect fill="var(--chip)" stroke="var(--accent)">'}
        proof={q.drawing}
      >
        <Drawing atlas={atlas} />
      </Case>
    </section>
  );
}
