// Which subjects the page speaks about, chosen from the index alone, so only one or two are ever downloaded.
import { ownCards } from "../../../cards";
import type { DomainDoc, IndexDomain, Lang } from "../../../contract";
import { buildTree, type TNode } from "../../../tree";
import type { Log } from "../../kernel/journal";
import { trailOf } from "../../kernel/trail";

const MOST = 2;

/** Nothing here yet means a first visit: the page then says what it is before it says what to do. */
export const isNew = (log: Log): boolean => !log.recent.length && !log.talks.length && !Object.keys(log.marks).length;

/** The subjects to plan from: read last, then slipped on, then marked weak; on a first visit, the one furthest along. */
export function planFrom(domains: IndexDomain[], log: Log, lang: Lang): string[] {
  const known = new Map(domains.filter((d) => d.cards > 0).map((d) => [d.id, d]));
  const weak = [...known.values()].filter((d) => (d.weak_count ?? 0) > 0).sort((a, b) => b.weak_count! - a.weak_count!);
  const asked = [...log.recent.map((r) => r.domain), ...log.talks.filter((t) => t.missed.length).map((t) => t.domain).reverse()];
  const ids = [...new Set([...asked, ...(asked.length ? weak.map((d) => d.id) : [])])].filter((id) => known.has(id));
  return ids.length ? ids.slice(0, MOST) : [...known.values()].sort(furthest(lang)).slice(0, 1).map((d) => d.id);
}
/** in the visitor's language first, then by share studied; a handful of cards is not a subject to show */
const furthest = (lang: Lang) => (a: IndexDomain, b: IndexDomain) =>
  Number(b.lang === lang) - Number(a.lang === lang) || Number(b.cards >= 100) - Number(a.cards >= 100) || (b.reach ?? 0) - (a.reach ?? 0) || b.cards - a.cards;

/** The leaf that shows a subject best to someone new: studied through, short enough to finish, and much rests on it. */
export function sampleLeaf(doc: DomainDoc): TNode | null {
  const leaves = trailOf(buildTree(doc.nodes)).filter((n) => !n.kids.length);
  const score = (n: TNode) => (n.studied === n.cards ? 4 : 0) + (ownCards(n) >= 3 && ownCards(n) <= 7 ? 2 : 0) + (n.core ? 1 : 0) + Math.min(n.bearing ?? 0, 20) / 20;
  return leaves.reduce<TNode | null>((best, n) => (!best || score(n) > score(best) ? n : best), null);
}

/** Started subjects by cards studied, then the others in the owner's order. */
export function shelve(domains: IndexDomain[]): { going: IndexDomain[]; waiting: IndexDomain[] } {
  return { going: domains.filter((d) => (d.studied ?? 0) > 0).sort((a, b) => b.studied! - a.studied!), waiting: domains.filter((d) => !d.studied) };
}

/** First sentence, and the rest: the owner's "about" opens with what this is and goes on to how it works. */
export function firstSentence(s: string): [string, string] {
  const m = /^.*?(?:。|[.!?](?=\s|$))/s.exec(s);
  return m ? [m[0].trim(), s.slice(m[0].length).trim()] : [s.trim(), ""];
}
