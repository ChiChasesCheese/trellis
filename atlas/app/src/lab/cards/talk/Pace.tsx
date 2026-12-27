import { useL } from "../../kernel/hooks";
import { Key } from "../../ui/Key";
import { clock, paceAt, PARTS } from "./timing";
import { spoken, type Session } from "./session";
import { useNow } from "./useSession";

export const usePartNames = () => {
  const l = useL();
  return [l("先说结论", "The point"), l("怎么做，为什么", "How and why"), l("代价和取舍", "What it costs")];
};

/** Not a countdown: a measure in three parts that says what an answer should be doing by now. Past its end it only rests. */
export function Pace({ s, target, still, onToggle }: { s: Session; target: number; still: boolean; onToggle: () => void }) {
  const l = useL();
  const now = useNow(s.since !== null);
  const ms = spoken(s, s.since === null ? 0 : Math.max(now, s.since));
  const { share, part, over } = paceAt(ms, target);
  const names = usePartNames();
  return (
    <div class="talk-pace">
      <div class="talk-parts" aria-hidden="true">
        {names.map((n, i) => <span key={i} style={{ flexGrow: PARTS[i as 0 | 1 | 2] }} class={i === part && !over ? "is-now" : ""}>{n}</span>)}
        <i style={{ transform: `scaleX(${share})`, transition: still || s.since === null || share === 0 ? "none" : "transform 1s linear" }} />
      </div>
      <p>
        <span class="talk-time">{clock(ms)}</span>
        <span>{s.since === null ? l("停着", "Paused") : over ? l("可以收尾了", "Time to wrap up") : l(`大约 ${clock(target)}`, `about ${clock(target)}`)}</span>
        <button class="btn" onClick={onToggle}>{s.since === null ? l("继续", "Resume") : l("暂停", "Pause")}<Key of="." /></button>
      </p>
      <span class="sr" role="status">{over ? l("可以收尾了", "Time to wrap up") : names[part]}</span>
    </div>
  );
}
