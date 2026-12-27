import { nameOf } from "../../kernel/commands";

/** The name of a press that is ours to act on; null when the focused control needs it itself. */
export function pressOf(e: KeyboardEvent): string | null {
  const combo = nameOf(e);
  const el = e.target instanceof Element ? e.target : null;
  if (!combo || combo.startsWith("mod+") || e.defaultPrevented) return null;
  if (el?.closest("input, textarea, select")) return null;
  if ((combo === "space" || combo === "enter") && el?.closest("button, a, summary, [role=button], [role=treeitem]")) return null;
  if (/arrow(left|right)$/.test(combo) && el?.closest("pre, table, .diagram")) return null;
  return combo;
}
