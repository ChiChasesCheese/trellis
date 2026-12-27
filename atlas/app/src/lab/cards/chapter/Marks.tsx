import { useL } from "../../kernel/hooks";
import type { Grade } from "../../kernel/journal";
import { Key } from "../../ui/Key";
import { Sheet, useGradeWords } from "../../ui/Progress";

export const MARK_KEYS: Record<Grade, string> = { 1: "u", 2: "i", 3: "o" };

/** Optional, for the reader only: next time this decides whether the card asks first. */
export function Marks({ grade, here, onGrade }: { grade: Grade | null; here: boolean; onGrade: (g: Grade) => void }) {
  const l = useL();
  const words = useGradeWords();
  return (
    <div class="chapter-marks" role="group" aria-label={l("刚才答得怎样", "How did you do")}>
      {([1, 2, 3] as const).map((g) => (
        <button key={g} class={`btn grade grade--${g}`} aria-pressed={grade === g} onClick={() => onGrade(g)}><Sheet g={g} />{words[g]}{here && <Key of={MARK_KEYS[g]} />}</button>
      ))}
    </div>
  );
}
