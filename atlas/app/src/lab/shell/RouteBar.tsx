import { langTag } from "../../context";
import { useCommands, useKernel, useL, useLog } from "../kernel/hooks";
import { hrefOf } from "../kernel/place";
import { underway } from "../kernel/route";
import { short } from "../ui/short";
import { Key } from "../ui/Key";
import type { StageProps } from "./Stages";
import "./RouteBar.css";

/** While a route is under way, on the map and in a card: its stops, which one this is, and the way to the next. */
export function RouteBar({ place, going }: Pick<StageProps, "place" | "going">) {
  const l = useL();
  const { journal, toast } = useKernel();
  const log = useLog();
  const on = place.at === "card" || place.at === "map"; // the same in both, so the stage does not change its height
  const r = on ? underway(log, place.domain && place.node ? { domain: place.domain, node: place.node } : null) : null;
  const next = r?.next ?? null;
  const last = !!r && r.i === r.stops.length - 1;
  const forward = () => (next ? going.go({ do: "read", domain: next.domain, node: next.node }) : going.go({ do: "home" }));
  useCommands(() => (r ? [{ id: "route-next", group: "go", name: last ? { zh: "走完了，回首页", en: "Finish the route" } : { zh: "路线的下一站", en: "Next stop on the route" }, keys: ["g n"], run: forward }] : []), [r?.at, r?.i, next?.node, place]);
  if (!r) return null;
  return (
    <nav class="route" aria-label={l("这次的路线", "This route")}>
      <ol>
        {r.stops.map((s, i) => (
          <li key={i} class={`${r.opened[i] ? "is-open" : ""}${i === r.i || s === next ? " is-named" : ""}`}>
            <a href={hrefOf({ at: "card", domain: s.domain, node: s.node, card: null })} aria-current={i === r.i ? "step" : undefined} aria-label={`${i + 1}. ${s.title}`} title={s.title}>
              <b>{i + 1}</b>
              <span lang={langTag(s.lang)}>{short(s.title)}</span>
            </a>
          </li>
        ))}
      </ol>
      <button class="btn" onClick={forward}>{last || !next ? l("走完了", "Finish") : r.i < 0 ? l("回到路线", "Back to the route") : l("下一站", "Next stop")}<Key of="g n" /></button>
      <button class="btn route-off" onClick={() => (journal.set(() => ({ route: null }), "route"), toast(l("路线收起来了。", "Route put away."), true))} aria-label={l("收起这条路线", "Put this route away")}>×</button>
    </nav>
  );
}
