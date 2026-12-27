import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { cardLabel, ownCards, rowLabel, sharedLead } from "../../../cards";
import { langTag } from "../../../context";
import { cardSeen, type TNode } from "../../../tree";
import { useCommands, useL } from "../../kernel/hooks";
import { hrefOf } from "../../kernel/place";
import type { CompanionProps } from "../../kernel/protocol";
import { minutesOf } from "../../kernel/trail";
import { Key } from "../../ui/Key";
import { branchAround } from "./where";
import "./rail.css";

/** Two lines are all a row has: without its glosses a name fits, and is not cut inside a bracket. */
const plain = (name: string) => name.replace(/（[^（）]*）|(?<=[\s\u3400-\u9fff])\([^()]*\)/g, "").replace(/\s+/g, " ").trim() || name;

/** Where am I in this leaf, in this branch, what comes next, how much is left. */
export default function Rail({ atlas, world, node, cards, current, next, onMap }: CompanionProps) {
  const l = useL();
  const [open, setOpen] = useState(false); // narrow screens only: the line at the bottom unfolds
  const list = useMemo(() => cards ?? [], [cards]);
  const at = Math.max(0, list.findIndex((c) => c.id === current));
  const names = useMemo(() => {
    const whole = list.map(cardLabel);
    const lead = sharedLead(whole);
    return whole.map((w) => plain(rowLabel(w, lead)));
  }, [list]);
  const left = useMemo(() => (list.length ? minutesOf(list.slice(at)) : null), [list, at]);
  const branch = useMemo(() => branchAround(world.tree, node), [world.tree, node]);
  const lang = langTag(world.doc.lang);
  const toLeaf = (n: TNode) => hrefOf({ at: "card", domain: world.id, node: n.id, card: null });
  const box = useRef<HTMLElement>(null);
  // the card being read stays in sight in a long list
  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>(".rail-body");
    const here = el?.querySelector<HTMLElement>("[aria-current=step]");
    if (!el || !here) return;
    const [a, b] = [here.getBoundingClientRect(), el.getBoundingClientRect()];
    if (a.top < b.top + 48 || a.bottom > b.bottom - 48) el.scrollTop += a.top - b.top - b.height / 3;
  }, [at, open, node.id]);
  useEffect(() => setOpen(false), [node.id]);
  useCommands(() => (atlas.wide ? [] : [{ id: "rail-open", group: "read", name: { zh: "展开或收起这一组的目录", en: "Open or close this leaf's contents" }, keys: ["l"], run: () => setOpen((o) => !o) }]), [atlas.wide]);

  const time = left === null ? "" : l(`还要大约 ${left} 分钟`, `about ${left} min left`);
  return (
    <aside ref={box} class={`rail${open ? " is-open" : ""}`} aria-label={l("读到哪里", "Where you are")} onKeyDown={(e) => open && e.key === "Escape" && (e.stopPropagation(), setOpen(false))}>
      <button class="rail-line" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span class="rail-count">{at + 1}/{list.length}</span>
        <span class="rail-ticks" aria-hidden="true">{list.map((c, i) => <i key={c.id} class={i === at ? "is-here" : i < at ? "is-past" : ""} />)}</span>
        <span>{time}</span>
      </button>
      <nav class="rail-body" aria-label={l("这一支", "This branch")}>
        {branch.parent && (
          <button class="rail-branch" lang={lang} onClick={onMap} title={l("在地图上看", "See it on the map")}>{branch.parent.title.replace(/`/g, "")}</button>
        )}
        {branch.before > 0 && <p class="rail-more">{l(`前面还有 ${branch.before} 组`, `${branch.before} before`)}</p>}
        <ol class="rail-leaves">
          {branch.near.map((n) =>
            n.id === node.id ? (
              <li key={n.id} class="is-here">
                <strong lang={lang}>{n.title.replace(/`/g, "")}</strong>
                <ol class="rail-cards">
                  {list.map((c, i) => {
                    const seen = cardSeen(node, c.id);
                    return (
                      <li key={c.id}>
                        <a lang={lang} href={hrefOf({ at: "card", domain: world.id, node: node.id, card: c.id })} aria-current={i === at ? "step" : undefined} onClick={() => setOpen(false)}>
                          {seen !== null && <i class={seen ? "is-seen" : ""} />}
                          <span>{names[i]}</span>
                          {seen && <span class="sr" lang={atlas.lang}>{l("学过", "learnt")}</span>}
                        </a>
                      </li>
                    );
                  })}
                </ol>
                <p class="rail-time">{time}</p>
              </li>
            ) : (
              <li key={n.id}>
                <a lang={lang} href={toLeaf(n)}><span>{n.title.replace(/`/g, "")}</span></a>
                {next?.id === n.id && <span class="rail-next">{l(`下一组，${ownCards(n)} 张`, `Next, ${ownCards(n)} ${ownCards(n) === 1 ? "card" : "cards"}`)}<Key of="]" /></span>}
              </li>
            ),
          )}
        </ol>
        {branch.after > 0 && <p class="rail-more">{l(`后面还有 ${branch.after} 组`, `${branch.after} after`)}</p>}
        {next && !branch.near.some((n) => n.id === next.id) && (
          <p class="rail-out"><span class="rail-next">{l(`下一组，${ownCards(next)} 张`, `Next, ${ownCards(next)} ${ownCards(next) === 1 ? "card" : "cards"}`)}<Key of="]" /></span><a lang={lang} href={toLeaf(next)}>{next.title.replace(/`/g, "")}</a></p>
        )}
      </nav>
    </aside>
  );
}
