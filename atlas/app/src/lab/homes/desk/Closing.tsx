import { useMemo } from "preact/hooks";
import { ownCards } from "../../../cards";
import { langTag } from "../../../context";
import type { DomainDoc } from "../../../contract";
import { buildTree } from "../../../tree";
import { useCommands, useKernel, useL } from "../../kernel/hooks";
import type { Grade, Log } from "../../kernel/journal";
import type { HomeProps } from "../../kernel/protocol";
import type { Route } from "../../kernel/route";
import { Key } from "../../ui/Key";
import { Title } from "../../ui/Title";
import { endOf, holds, weakestOf, type StopEnd } from "./ends";
import { openedBy } from "./opens";
import { keyOf } from "./planning";
import type { Texts } from "./useTexts";
import { short } from "./words";
import "./closing.css";

const HOW: Record<string, string> = { 3: "had", 2: "part", 1: "miss" };
/** beyond this many the list is a catalogue */
const NAMED = 5;

type Props = HomeProps & { log: Log; docs: DomainDoc[]; route: Route; texts: Texts; ready: boolean; onAway: () => void };

/** The route has been walked: what stayed, what did not, what it opened, and the one thing to do now. */
export function Closing({ go, href, log, docs, route, texts, ready, onAway }: Props) {
  const l = useL();
  const { toast } = useKernel();
  const trees = useMemo(() => new Map(docs.map((d) => [d.id, buildTree(d.nodes)])), [docs]);
  const ends = useMemo(
    () => route.stops.map((s) => {
      const text = texts.get(keyOf(s));
      const n = trees.get(s.domain)?.byId.get(s.node);
      return endOf(s, route.at, log, text?.ids ?? null, n ? ownCards(n) : 0);
    }),
    [route, texts, trees, log],
  );
  const opened = useMemo(() => {
    const kept = ends.filter(holds).map((e) => e.stop);
    const through = (d: string) => new Set(kept.filter((s) => s.domain === d).map((s) => s.node));
    const all = kept.flatMap((s) => {
      const tree = trees.get(s.domain);
      return tree ? openedBy(tree, s.node, through(s.domain)).map((n) => ({ domain: s.domain, lang: s.lang, node: n.id, title: n.title })) : [];
    });
    return all.filter((x, i) => all.findIndex((y) => keyOf(y) === keyOf(x)) === i);
  }, [ends, trees]);
  const sum = (of: (e: StopEnd) => number) => ends.reduce((s, e) => s + of(e), 0);
  const had = sum((e) => e.had);
  const tried = had + sum((e) => e.partly + e.missed);
  const weak = weakestOf(ends);
  const on = weak && trees.get(weak.stop.domain)?.byId.get(weak.stop.node)?.required_by?.map((r) => trees.get(weak.stop.domain)!.byId.get(r)?.title).find(Boolean);

  const mend = () => weak && go({ do: "read", domain: weak.stop.domain, node: weak.stop.node, card: weak.first });
  const away = () => (onAway(), toast(l("这条路线收起来了", "Route put away"), true));
  const act = weak ? mend : away;
  useCommands(() => [{ id: "desk-begin", group: "go", name: weak ? { zh: "去补最弱的一站", en: "Repair the weakest stop" } : { zh: "收起来，排下一条", en: "Put it away and plan the next" }, keys: ["s"], when: (p) => p.at === "home", run: () => void act() }], [weak, route]);

  const n = ends.length;
  const word = (e: StopEnd) =>
    !e.had && !e.partly && !e.missed
      ? l("读过，没试", "Read, not tried")
      : [
          e.had && l(`想起 ${e.had}`, `${e.had} came back`),
          e.partly && l(`一部分 ${e.partly}`, `${e.partly} in part`),
          e.missed && l(`没想起 ${e.missed}`, `${e.missed} missed`),
          e.untried && l(`没试 ${e.untried}`, `${e.untried} not tried`),
        ].filter(Boolean).join(l("，", ", "));
  if (!ready) return <p class="desk-end desk-end--wait" role="status">{l("正在看这一路的记录…", "Looking back over the route…")}</p>;
  return (
    <section class="desk-end">
      <div class="desk-end-head">
        <p class="desk-when">{l("这条路线走完了", "The route is finished")}</p>
        <h1>{(!tried
          ? [l(`${n} 组都读过了，`, `All ${n} read, `), l("还没有合上答案试过", "none tried without the answer")]
          : [l(`${n} 组里试了 ${tried} 张，`, `${n} stops, ${tried} cards tried, `), had === tried ? l("都想起来了", "and all came back") : l(`想起 ${had} 张`, `${had} came back`)]
        ).map((x, i) => <span key={i}>{x}</span>)}</h1>
      </div>
      <ol class="desk-ends">
        {ends.map((e, i) => (
          <li key={i}>
            <h2 lang={langTag(e.stop.lang)}><a href={href({ do: "read", domain: e.stop.domain, node: e.stop.node, card: e.first })}><Title of={e.stop.title} /></a></h2>
            <span class="desk-sheets" aria-hidden="true">{e.marks.map((g: Grade | null, k) => <i key={k} class={g ? `is-${HOW[g]}` : undefined} />)}</span>
            <p>{word(e)}</p>
          </li>
        ))}
      </ol>
      <div class="desk-next">
        <h2>{weak ? l("先补这一站", "Repair this one first") : l("接下来", "What next")}</h2>
        <p>
          {weak ? (
            <><span lang={langTag(weak.stop.lang)}><Title of={weak.stop.title} /></span>{l("：", ": ")}{weak.missed ? l(`${weak.missed} 张没想起来`, `${weak.missed} missed`) : l(`${weak.partly} 张只想起一部分`, `${weak.partly} came back only in part`)}{on && l(`，「${short(on)}」要靠它`, `, and “${short(on)}” rests on it`)}{l("。", ".")}</>
          ) : (
            tried ? l("没有要补的。这条路线可以收起来了。", "Nothing to repair. This route can be put away.") : l("没试过，就说不出哪里要补。这条路线可以收起来了。", "Nothing was tried, so there is no telling what to repair. This route can be put away.")
          )}
        </p>
        <button class="btn desk-main" onClick={act}>{weak ? l("去补", "Repair it") : l("收起来，排下一条", "Put it away, plan the next")}<Key of="s" /></button>
        {weak && <button class="desk-quiet" onClick={away}>{l("收起来，排下一条", "Put it away, plan the next")}</button>}
        {opened.length > 0 && (
          <>
            <h2>{l("现在可以读了", "Open to you now")}</h2>
            <ul>
              {opened.slice(0, NAMED).map((x) => <li key={keyOf(x)}><a lang={langTag(x.lang)} href={href({ do: "read", domain: x.domain, node: x.node })}><Title of={x.title} /></a></li>)}
            </ul>
            {opened.length > NAMED && <p>{l(`还有 ${opened.length - NAMED} 个，在地图上看得到。`, `${opened.length - NAMED} more are on the map.`)}</p>}
          </>
        )}
      </div>
    </section>
  );
}
