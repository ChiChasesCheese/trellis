// Which cards ask before they tell. Asking helps on what is half known; on new material it mostly slows a first read, and on
// what is well known it wastes time. So each card takes one of three postures, from what Anki and this browser already know.
import type { CardLine } from "../../../contract";
import type { TNode } from "../../../tree";
import type { Log } from "../../kernel/journal";

export type Why = "missed" | "partly" | "fading" | "learnt" | "opener" | "every" | "had" | "solid" | "new";
export interface Posture {
  /** ask: the answer waits behind a blank. fold: closed, but nothing is asked. tell: open */
  kind: "ask" | "fold" | "tell";
  why: Why;
}
/** where it pays, every card, none */
export type Asking = "some" | "all" | "none";

const SOLID = 0.9;
const p = (kind: Posture["kind"], why: Why): Posture => ({ kind, why });

export function postureOf(card: string, i: number, node: Pick<TNode, "seenIds" | "hold" | "flags">, tries: Log["tries"]): Posture {
  const last = tries[card]?.g;
  if (last === 1) return p("ask", "missed");
  if (last === 2) return p("ask", "partly");
  if (last === 3) return p("fold", "had");
  if (node.seenIds?.has(card)) {
    if (node.hold == null) return p("ask", "learnt");
    return node.hold < SOLID || node.flags.includes("weak") ? p("ask", "fading") : p("fold", "solid");
  }
  // a guess before reading helps what follows, even a wrong one; once per leaf is enough
  return i === 0 ? p("ask", "opener") : p("tell", "new");
}

export function postures(cards: CardLine[], node: Pick<TNode, "seenIds" | "hold" | "flags">, tries: Log["tries"], asking: Asking): Posture[] {
  return cards.map((c, i) => {
    const own = postureOf(c.id, i, node, tries);
    if (asking === "none") return p("tell", own.why);
    return asking === "all" && own.kind !== "ask" ? p("ask", "every") : own;
  });
}
