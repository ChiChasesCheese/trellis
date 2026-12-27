import { useEffect, useState } from "preact/hooks";
import { useKernel, useL } from "../kernel/hooks";
import type { Slot } from "../kernel/protocol";
import { directionOf, SLOTS, writeRecipe, type Recipe } from "../kernel/recipe";
import { shelf } from "../shelf";
import type { OverlayProps } from "./Overlays";
import { Sheet } from "./Sheet";
import "./Parts.css";

const KEEP = "trellis-lab-kept";
interface Kept {
  recipe: Recipe;
  note: string;
}
const readKept = (): Kept[] => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEEP) ?? "[]");
    return Array.isArray(v) ? (v as Partial<Kept>[]).filter((k) => k?.recipe && typeof k.recipe === "object").map((k) => ({ recipe: k.recipe!, note: String(k.note ?? "") })) : [];
  } catch {
    return [];
  }
};
const same = (a: Recipe, b: Recipe) => writeRecipe(shelf, a, "") === writeRecipe(shelf, b, "");

/** Choose a direction whole, or swap one part at a time, with the page live beside it. What you like can be kept and compared. */
export function Parts({ recipe, setRecipe, setLayer }: OverlayProps) {
  const { lang, toast } = useKernel();
  const l = useL();
  const [kept, setKept] = useState(readKept);
  useEffect(() => {
    try {
      localStorage.setItem(KEEP, JSON.stringify(kept));
    } catch {
      /* private window: kept for this page */
    }
  }, [kept]);
  const NAMES: Record<Slot | "look", string> = { home: l("首页", "Home"), map: l("地图", "Map"), card: l("读卡片", "Reading"), companion: l("读的时候旁边放什么", "Beside the card"), look: l("外观", "Look") };
  const options = (s: Slot | "look") => (s === "look" ? shelf.looks : shelf.parts[s]);
  const nameOf = (s: Slot | "look", r: Recipe) => options(s).find((x) => x.id === r[s])?.name[lang] ?? r[s];
  const label = (r: Recipe) => directionOf(shelf, r)?.name[lang] ?? (["map", "card", "look"] as const).map((s) => nameOf(s, r)).join(" + ");
  const now = directionOf(shelf, recipe);
  const mine = kept.find((k) => same(k.recipe, recipe));
  const copy = () => {
    const text = kept.map((k) => `${label(k.recipe)}: ${location.origin}${location.pathname}${writeRecipe(shelf, k.recipe, "")}${k.note ? `  ${k.note}` : ""}`).join("\n");
    void navigator.clipboard?.writeText(text).then(() => toast(l("已复制，可以直接贴给我", "Copied")), () => toast(l("浏览器不允许复制", "The browser refused to copy")));
  };
  return (
    <Sheet wide title={l("换方向、换模块", "Directions and parts")} onClose={() => setLayer(null)}>
      <div class="dirs" role="group" aria-label={l("整套方向", "Whole directions")}>
        {shelf.directions.map((d) => (
          <button key={d.id} class="dir" aria-pressed={now?.id === d.id} onClick={() => setRecipe(d.recipe)}>
            <img src={`./lab-shots/${d.id}.webp`} alt="" width="176" height="110" loading="lazy" onError={(e) => (e.currentTarget.hidden = true)} />
            <b>{d.name[lang]}</b>
            <span>{d.why[lang]}</span>
          </button>
        ))}
      </div>
      {([...SLOTS.filter((s) => s !== "home"), "look", "home"] as const).map((s) => {
        const on = options(s).find((x) => x.id === recipe[s]);
        return (
          <fieldset key={s} class="slot">
            <legend>{NAMES[s]}</legend>
            <div>
              {options(s).map((x) => (
                <label key={x.id}>
                  <input type="radio" name={`slot-${s}`} checked={recipe[s] === x.id} onChange={() => setRecipe({ ...recipe, [s]: x.id })} />
                  <span>{x.name[lang]}</span>
                </label>
              ))}
            </div>
            <p>{on?.why[lang]}</p>
          </fieldset>
        );
      })}
      <section class="kept">
        <h3>{l("留下来的", "Kept")}</h3>
        {!kept.length && <p>{l("看到喜欢的组合就留下，最后一起比较。", "Keep the combinations you like and compare them at the end.")}</p>}
        {kept.map((k, i) => (
          <div class="kept-row" key={writeRecipe(shelf, k.recipe, "")}>
            <button class="kept-name" aria-pressed={k === mine} onClick={() => setRecipe(k.recipe)}>{label(k.recipe)}</button>
            <input value={k.note} placeholder={l("喜欢哪里，不喜欢哪里", "What works, what does not")} aria-label={l("备注", "Note")} onInput={(e) => setKept(kept.map((x, j) => (j === i ? { ...x, note: e.currentTarget.value } : x)))} />
            <button class="btn" onClick={() => setKept(kept.filter((x) => x !== k))}>{l("移除", "Remove")}</button>
          </div>
        ))}
        <p class="kept-do">
          {!mine && <button class="btn" onClick={() => setKept([...kept, { recipe, note: "" }])}>{l("留下现在这套", "Keep this one")}</button>}
          {kept.length > 0 && <button class="btn" onClick={copy}>{l("复制这份清单", "Copy the list")}</button>}
        </p>
      </section>
    </Sheet>
  );
}
