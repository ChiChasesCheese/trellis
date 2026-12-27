// How far, in cards. Pure: read from the snapshot and the journal, kept nowhere.
import { cardLabel, rowLabel, sharedLead } from "../../cards";
import type { CardLine } from "../../contract";
import type { Grade, Log } from "../kernel/journal";
import type { World } from "../kernel/protocol";
import { marksSince, openedAt } from "../kernel/since";
import { faceOf, ownLabels } from "./face";
import { short } from "./short";

export type Marks = Readonly<Record<string, Grade>>;

/** What the reader said of these cards since the leaf was opened. */
export const marksHere = (log: Log, domain: string, node: string, ids: readonly string[]): Marks => marksSince(ids, log.tries, openedAt(log, domain, node));

/** Cards of the subject studied in Anki by the last export, and those read or tried here that it does not know yet. */
export function subjectCount(world: Pick<World, "doc" | "tree" | "trail" | "names">, log: Pick<Log, "read" | "tries">): { done: number; of: number } {
  const known = world.tree.roots.reduce((s, n) => s + (n.studied ?? 0), 0);
  const seen = new Set(world.trail.flatMap((n) => [...(n.seenIds ?? [])]));
  const here = new Set(world.trail.flatMap((n) => (n.seenIds ? (world.names(n.id) ?? []) : []).filter((c) => !seen.has(c.id) && (log.read[c.id] || log.tries[c.id])).map((c) => c.id)));
  return { done: Math.min(world.doc.cards, known + here.size), of: world.doc.cards };
}

/** The cards of a leaf by short name. Cards that would read the same say which side of the subject they take: 「热点键：怎么选」. */
export function cardNames(cards: CardLine[]): string[] {
  const whole = cards.map(cardLabel);
  const lead = sharedLead(whole);
  const names = whole.map((w) => short(rowLabel(w, lead)));
  const own = ownLabels(cards.map(faceOf));
  return names.map((n, i) => (own[i]!.length && names.indexOf(n) !== names.lastIndexOf(n) ? `${n}：${own[i]!.join("，")}` : n));
}
