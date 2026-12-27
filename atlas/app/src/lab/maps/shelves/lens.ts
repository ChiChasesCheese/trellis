// One question at a time, asked of the same picture. A lens says how each card's mark is drawn; nothing ever moves.
import { cardSeen, type TNode } from "../../../tree";
import type { IndexDomain, Lang } from "../../../contract";
import type { Words } from "../../kernel/protocol";
import type { Cell } from "./flow";

export type LensId = "studied" | "hold" | "ready" | "repair" | "core";
/** how a mark is drawn: `slot` is an empty place; short, mid and tall are heights of the same mark */
export type Mark = "slot" | "leaf" | "leafDeep" | "short" | "mid" | "tall" | "ink" | "blight" | "solid";

export interface Lens {
  id: LensId;
  name: Words;
  /** what the marks mean, in the legend: a sample and its words */
  key: { mark: Mark; means: Words }[];
}
const w = (zh: string, en: string): Words => ({ zh, en });

export const LENSES: Lens[] = [
  { id: "studied", name: w("学过的", "Studied"), key: [{ mark: "leafDeep", means: w("学过的卡", "studied card") }, { mark: "slot", means: w("还没学", "not yet") }] },
  {
    id: "hold",
    name: w("记得住的", "Remembered"),
    key: [
      { mark: "tall", means: w("记得住，九成以上", "holds, 90% or more") },
      { mark: "mid", means: w("七成到九成", "70 to 90%") },
      { mark: "short", means: w("不到七成", "under 70%") },
      { mark: "slot", means: w("复习还不够，看不出", "too few reviews to tell") },
    ],
  },
  { id: "ready", name: w("现在能学的", "Can learn now"), key: [{ mark: "ink", means: w("先修已学过，这组还没学", "what it rests on is studied, it is not") }] },
  { id: "repair", name: w("忘了的", "Forgotten"), key: [{ mark: "blight", means: w("学过，但答错太多", "studied, missed too often") }] },
  { id: "core", name: w("核心主题", "Core topics"), key: [{ mark: "solid", means: w("必须会的部分", "the part you must know") }, { mark: "slot", means: w("可以后学", "can wait") }] },
];
export const lensOf = (id: LensId): Lens => LENSES.find((l) => l.id === id)!;

/** The mark of every card of a cell, or a function of the card's place when cards differ (`studied` with names known). */
export function markOf(lens: LensId, c: Cell): Mark {
  const n = c.n;
  switch (lens) {
    case "studied":
      return c.cards > 0 && (c.seen ?? 0) >= c.cards ? "leafDeep" : "leaf";
    case "hold":
      return n.hold === null || !n.studied ? "slot" : n.hold >= 0.9 ? "tall" : n.hold >= 0.7 ? "mid" : "short";
    case "ready":
      return n.ready && !n.kids.length ? "ink" : "slot";
    case "repair":
      return n.flags.includes("weak") ? "blight" : "slot";
    case "core":
      return n.core ? "solid" : "slot";
  }
}

/** The same in words, beside a name: retention and repair are read, not guessed from a height or a colour. */
export function noteOf(lens: LensId, n: TNode, lang: Lang): string {
  if (lens === "hold" && n.hold !== null && n.studied) return `${Math.round(n.hold * 100)}%`;
  if (lens === "repair" && n.flags.includes("weak")) return lang === "en" ? "forgotten" : "忘了";
  return "";
}

/** Which of a cell's cards are studied, in reading order. Before the card names are in, only how many: filled from the left. */
export function seenMarks(c: Cell, names: readonly { id: string }[] | null): boolean[] {
  if (names?.length === c.cards && c.n.seenIds) return names.map((x) => cardSeen(c.n, x.id) === true);
  return Array.from({ length: c.cards }, (_, i) => i < (c.seen ?? 0));
}

/** What a lens says about a whole subject, from the index: the line under its title. Null: nothing to say. */
export function tally(lens: LensId, d: IndexDomain): Words {
  const n = (x: number) => x.toLocaleString("en-US");
  const cards = w(`${n(d.cards)} 张`, `${n(d.cards)} cards`);
  if (lens === "studied") return d.studied ? w(`学过 ${n(d.studied)} / ${n(d.cards)}`, `${n(d.studied)} of ${n(d.cards)}`) : cards;
  if (lens === "hold") return d.hold === null ? w("还看不出", "no data yet") : w(`记住 ${Math.round(d.hold * 100)}%`, `${Math.round(d.hold * 100)}% held`);
  if (lens === "ready") return w(`${n(d.ready_count ?? 0)} 组现在能学`, `${n(d.ready_count ?? 0)} to learn now`);
  if (lens === "repair") return d.weak_count ? w(`${n(d.weak_count)} 组忘了`, `${n(d.weak_count)} forgotten`) : w("没有忘了的", "none");
  return cards;
}
