import { useEffect, useRef } from "preact/hooks";
import { useL } from "../kernel/hooks";
import { firstReadable, weakestFirst } from "../kernel/trail";
import { summaryOf, type TNode } from "../../tree";
import { langTag } from "../../context";
import { Sheet } from "./Sheet";
import type { OverlayProps } from "./Overlays";

/** What this topic rests on and what it unlocks: the prerequisite least well kept comes first, because that is the repair. */
export function Links({ world, place, going, setLayer }: OverlayProps) {
  const l = useL();
  const list = useRef<HTMLDivElement>(null);
  const id = "node" in place ? place.node : null;
  const node = id && world ? world.tree.byId.get(id) : null;
  useEffect(() => void list.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true }), [id]);
  if (!node || !world) return null;
  const rests = weakestFirst(world.tree, node.requires);
  const unlocks = (node.required_by ?? []).map((x) => world.tree.byId.get(x)).filter((n): n is TNode => !!n);
  const open = (n: TNode) => {
    const to = firstReadable(world.trail, n);
    going.go(place.at === "card" && to ? { do: "read", domain: world.id, node: to.id } : { do: "map", domain: world.id, node: n.id });
  };
  const kept = (n: TNode) => {
    if (n.studied == null || !n.cards) return "";
    if (!n.studied) return l("还没学", "Not studied");
    return n.hold == null ? l(`学过 ${n.studied} / ${n.cards}`, `${n.studied} of ${n.cards} studied`) : l(`记住 ${Math.round(n.hold * 100)}%`, `${Math.round(n.hold * 100)}% kept`);
  };
  const group = (title: string, ns: TNode[], none: string) => (
    <section>
      <h3>{title}</h3>
      {ns.length ? (
        ns.map((n) => (
          <button key={n.id} class="link" onClick={() => open(n)}>
            <span class="link-name" lang={langTag(world.doc.lang)}>{n.title}</span>
            <span class={`link-kept${n.flags.includes("weak") ? " link-kept--weak" : ""}`}>{n.flags.includes("weak") ? l("要补 ", "Weak ") : ""}{kept(n)}</span>
            {summaryOf(n) && <span class="link-sum" lang={langTag(world.doc.lang)}>{summaryOf(n)}</span>}
          </button>
        ))
      ) : (
        <p>{none}</p>
      )}
    </section>
  );
  return (
    <Sheet title={node.title} lang={langTag(world.doc.lang)} onClose={() => setLayer(null)}>
      <div ref={list}>
        {group(l("先要懂", "Rests on"), rests, l("没有先修，可以直接读。", "Nothing. You can start here."))}
        {group(l("学会后能读", "Unlocks"), unlocks, l("没有别的主题以它为前提。", "No other topic builds on this one."))}
      </div>
    </Sheet>
  );
}
