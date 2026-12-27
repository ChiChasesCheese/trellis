// The one rule every reader follows for what counts as "just now": the marks made since this leaf was opened. An opening
// lasts through the map, a change of reader and a reload; it ends when another leaf is read, or after a few hours.
// Parts may not import each other, so cards/focus and cards/chapter each hold this file; since.test.ts keeps them the same.
import type { Grade, Log } from "../../kernel/journal";

const SITTING = 4 * 3600_000;

/** when the reader was last on another leaf */
export const elsewhere = (log: Log, domain: string, node: string): number => log.recent.find((r) => r.domain !== domain || r.node !== node)?.at ?? 0;
export const openedAt = (log: Log, domain: string, node: string, now = Date.now()): number => Math.max(elsewhere(log, domain, node), now - SITTING);

/** Read from the journal every time, never kept: what is undone there is gone here. */
export function marksSince(ids: readonly string[], tries: Log["tries"], since: number): Record<string, Grade> {
  return Object.fromEntries(ids.flatMap((id) => (tries[id] && tries[id].at >= since ? [[id, tries[id].g]] : [])));
}
