import { useL, useKernel } from "../../kernel/hooks";
import type { Grade } from "../../kernel/journal";
import type { Words } from "../../kernel/protocol";
import { Key } from "../../ui/Key";

/** One line for a neighbour's name: without its glosses, so that it is not cut inside a bracket. */
const brief = (name: string | null) => name && (name.replace(/`|\*\*/g, "").replace(/（[^（）]*）|(?<=[\s\u3400-\u9fff])\([^()]*\)/g, "").replace(/\s+/g, " ").trim() || name);

/** Three neighbouring keys, under the hand that already has J and K. */
export const MARKS: { g: Grade; key: string; name: Words }[] = [
  { g: 1, key: "u", name: { zh: "没想起来", en: "Missed" } },
  { g: 2, key: "i", name: { zh: "一部分", en: "Partly" } },
  { g: 3, key: "o", name: { zh: "想起来了", en: "Had it" } },
];

interface Props {
  open: boolean;
  grade: Grade | null;
  prev: string | null;
  next: string | null;
  onTurn: (dir: 1 | -1) => void;
  onShow: () => void;
  onMark: (g: Grade) => void;
}

export function Foot({ open, grade, prev, next, onTurn, onShow, onMark }: Props) {
  const l = useL();
  const { lang } = useKernel();
  return (
    <footer class="focus-foot">
      <button class="focus-turn" aria-disabled={!prev} onClick={() => onTurn(-1)}>
        <span class="focus-chev" aria-hidden="true">‹</span><span class="focus-word">{l("上一张", "Previous")}<Key of="k" /></span><span class="focus-name">{brief(prev)}</span>
      </button>
      {open ? (
        <div class="focus-marks" role="group" aria-label={l("刚才答得怎样", "How did you do")}>
          {MARKS.map(({ g, key, name }) => (
            <button key={g} class="btn" aria-pressed={grade === g} onClick={() => onMark(g)}>{name[lang]}<Key of={key} /></button>
          ))}
        </div>
      ) : (
        <button class="btn focus-show" onClick={onShow}>{l("看答案", "Show the answer")}<Key of="space" /></button>
      )}
      <button class="focus-turn focus-turn--next" aria-disabled={!next} onClick={() => onTurn(1)}>
        <span class="focus-chev" aria-hidden="true">›</span><span class="focus-word">{l("下一张", "Next")}<Key of="j" /></span><span class="focus-name">{brief(next)}</span>
      </button>
    </footer>
  );
}
