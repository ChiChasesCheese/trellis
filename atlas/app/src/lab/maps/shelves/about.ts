// What a place says of itself when the pointer or the keyboard is on it: its name, where it belongs, how much is studied.
import type { IndexDomain, Lang } from "../../../contract";
import type { TNode } from "../../../tree";
import type { Sheet } from "./flow";
import { noteOf } from "./lens";
import { shortTitle } from "./plate";

export function aboutPlace(d: IndexDomain, sheet: Sheet | null, id: string | null, far: boolean, lang: Lang): string[] {
  const count = (cards: number, studied: number | null) => {
    const [n, on] = [cards.toLocaleString("en-US"), (studied ?? 0).toLocaleString("en-US")];
    if (!cards) return lang === "en" ? "No cards yet" : "还没有卡片";
    return lang === "en" ? `${on} of ${n} cards studied` : `学过 ${on} / ${n} 张`;
  };
  const held = (n: TNode) => (n.hold === null || !n.studied ? "" : `${lang === "en" ? "retention " : "记住 "}${Math.round(n.hold * 100)}%`);
  const c = id ? sheet?.byId.get(id) : undefined;
  if (!c) return [d.title, count(d.cards, d.studied)];
  // the way down to it, without its own name; the subject only where several are in view
  const up: string[] = [];
  for (let q = c.n.parent ? sheet!.byId.get(c.n.parent) : undefined; q; q = q.n.parent ? sheet!.byId.get(q.n.parent) : undefined) up.unshift(shortTitle(q.n.title));
  if (far) up.unshift(shortTitle(d.title));
  return [c.n.title, ...(up.length ? [up.join(" › ")] : []), [count(c.n.cards, c.n.studied), held(c.n), noteOf("repair", c.n, lang)].filter(Boolean).join(lang === "en" ? ", " : "，")];
}
