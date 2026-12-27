import { useL } from "../../kernel/hooks";
import type { Grade } from "../../kernel/journal";
import { Key } from "../../ui/Key";

export const MARK_KEYS: Record<Grade, string> = { 1: "u", 2: "i", 3: "o" };

/** Optional, for the reader only: next time this decides whether the card asks first. */
export function Marks({ grade, here, onGrade }: { grade: Grade | null; here: boolean; onGrade: (g: Grade) => void }) {
  const l = useL();
  const names: [Grade, string][] = [[1, l("没想起来", "Missed")], [2, l("一部分", "Partly")], [3, l("想起来了", "Had it")]];
  return (
    <div class="chapter-marks" role="group" aria-label={l("刚才答得怎样", "How did you do")}>
      {names.map(([g, name]) => (
        <button key={g} class="btn" aria-pressed={grade === g} onClick={() => onGrade(g)}>{name}{here && <Key of={MARK_KEYS[g]} />}</button>
      ))}
    </div>
  );
}
