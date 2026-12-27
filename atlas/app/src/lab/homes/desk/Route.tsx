import type { CSSProperties } from "preact";
import { useEffect, useRef } from "preact/hooks";
import { langTag } from "../../../context";
import { useCommands, useKernel, useL } from "../../kernel/hooks";
import type { HomeProps, Place } from "../../kernel/protocol";
import { Title } from "../../ui/Title";
import { Key } from "../../ui/Key";
import { BUDGETS, total } from "./planning";
import type { Plan } from "./usePlan";
import { reason } from "./words";

type Props = Pick<HomeProps, "go" | "href"> & { plan: Plan; state: "loading" | "error" | "ok"; retry: () => void; /** it opens the page: its heading is the page's */ lead?: boolean };

const atHome = (p: Place) => p.at === "home";

/** The time there is, drawn as a ruler: every leaf takes the length it needs. */
export function Route({ plan, state: loading, retry, go, href, lead }: Props) {
  const l = useL();
  const { toast } = useKernel();
  const { budget, done } = plan;
  const legs = plan.legs ?? [];
  const state = loading === "ok" && !plan.legs ? "loading" : loading;
  const sure = legs.every((x) => x.measured);
  const H = lead ? "h1" : "h2";
  // the button that led here is gone with the closing
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => void (lead && head.current?.focus()), [lead]);
  const begin = () => {
    const leg = plan.begin();
    if (leg) go({ do: "read", domain: leg.domain, node: leg.node });
  };
  const longer = () => plan.setBudget(BUDGETS[(BUDGETS.indexOf(budget) + 1) % BUDGETS.length]!);
  useCommands(
    () => [
      { id: "desk-begin", group: "go", name: { zh: "开始这条路线", en: "Begin the route" }, keys: ["s"], when: (p) => p.at === "home", run: begin },
      ...(done ? [] : [{ id: "desk-time", group: "local" as const, name: { zh: "换一个时长", en: "Change the time" }, keys: ["t"], when: atHome, run: longer }]),
    ],
    [plan],
  );
  const drop = () => (plan.drop(), toast(l("这条路线收起来了", "Route put away"), true));
  const change = (i: number) => plan.change(i) || toast(l("这段时间里没有别的合适的了。", "Nothing else fits this time."));
  let at = 0;
  return (
    <section class="desk-route" aria-labelledby="desk-route-h">
      <header>
        <H id="desk-route-h" ref={head} tabIndex={lead ? -1 : undefined}>{done ? l("这次的路线", "This sitting") : lead ? l("下一条路线", "The next route") : l("留一段时间", "Set some time aside")}</H>
        {!done && <div class="desk-time" role="radiogroup" aria-label={l("多少分钟", "How many minutes")}>
          {BUDGETS.map((b) => (
            <label key={b}>
              <input type="radio" name="desk-time" checked={b === budget} onChange={() => plan.setBudget(b)} />
              <span>{b}</span>
            </label>
          ))}
          <span class="desk-unit" aria-hidden="true">{l("分钟", "min")}<Key of="t" /></span>
        </div>}
        {legs.length > 0 && (
          <div class="desk-go">
            <button class="btn desk-main" onClick={begin}>{done ? l("接着走", "Carry on") : l(`开始，${sure ? "" : "约 "}${total(legs)} 分钟`, `Begin, ${sure ? "" : "about "}${total(legs)} min`)}<Key of="s" /></button>
            {done && <button class="btn" onClick={drop}>{l("换一条路线", "Plan another")}</button>}
          </div>
        )}
      </header>
      {state === "error" && <p role="alert">{l("学科目录没有读到。", "The subject did not load.")} <button class="btn" onClick={retry}>{l("重试", "Retry")}</button></p>}
      {state === "loading" && <p class="desk-wait" style={{ "--m": budget } as CSSProperties}>{l("正在看你学到了哪里…", "Looking at where you are…")}</p>}
      {state === "ok" && !legs.length && <p>{l("这里已经没有没读过的了，从下面挑一个学科。", "Everything here has been read. Choose a subject below.")}</p>}
      {state !== "loading" && legs.length > 0 && (
        <>
          <ol>
            {legs.map((leg, i) => {
              const from = at;
              at += leg.minutes;
              return (
                <li key={i} class={done?.[i] ? "is-done" : undefined} style={{ "--m": leg.minutes } as CSSProperties}>
                  <span class="desk-mark" aria-hidden="true">{from}</span>
                  <div>
                    <h3 lang={langTag(leg.lang)}><a href={href({ do: "read", domain: leg.domain, node: leg.node })}><Title of={leg.title} /></a></h3>
                    {leg.why && <p class="desk-reason">{leg.kind === "repair" && <b>{l("先补：", "Repair: ")}</b>}{reason(l, leg)}</p>}
                    <p class="desk-size"><span lang={langTag(leg.lang)}>{leg.subject}</span>{leg.cards > 0 && l(`，${leg.cards} 张卡，${leg.measured ? "读" : "约"} ${leg.minutes} 分钟`, `, ${leg.cards} ${leg.cards === 1 ? "card" : "cards"}, ${leg.measured ? "" : "about "}${leg.minutes} min to read`)}</p>
                  </div>
                  {done ? <span class="desk-did">{done[i] === "explained" ? l("讲过了", "Explained") : done[i] ? l("打开过", "Opened") : ""}</span> : <button class="btn" onClick={() => change(i)} aria-label={l(`换一组，不读「${leg.title}」`, `Swap “${leg.title}”`)}>{l("换一组", "Swap")}</button>}
                </li>
              );
            })}
          </ol>
          <p class="desk-total" aria-hidden="true"><span class="desk-mark">{total(legs)}</span></p>
          <p class="sr" role="status">{legs.map((x) => x.title).join(l("；", "; "))}</p>
        </>
      )}
    </section>
  );
}
