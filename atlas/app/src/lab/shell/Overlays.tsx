import type { Command } from "../kernel/commands";
import { useKernel, useL } from "../kernel/hooks";
import type { Slot } from "../kernel/protocol";
import { SLOTS, type Recipe } from "../kernel/recipe";
import { shelf } from "../shelf";
import { Key } from "../ui/Key";
import type { StageProps } from "./Stages";

/** what lies over the page; one at a time, Esc closes it */
export type Layer = "palette" | "keys" | "parts" | "links" | null;

export interface OverlayProps extends StageProps {
  layer: Layer;
  setLayer: (l: Layer) => void;
  setRecipe: (r: Recipe) => void;
  following: Command[] | null;
}

export function Overlays(p: OverlayProps) {
  if (p.following) return <Following next={p.following} />;
  if (p.layer === "parts") return <Parts {...p} />;
  if (p.layer === "keys") return <Keys {...p} />;
  return null;
}

function Following({ next }: { next: Command[] }) {
  const { lang } = useKernel();
  return (
    <div class="over over--next">
      {next.map((c) => (
        <span key={c.id}>{c.name[lang]}<Key of={c.keys!.find((k) => k.includes(" "))!.split(" ")[1]!} /></span>
      ))}
    </div>
  );
}

function Keys({ place }: OverlayProps) {
  const { commands, lang } = useKernel();
  const l = useL();
  return (
    <aside class="over" aria-label={l("快捷键", "Shortcuts")}>
      <ul>
        {commands.live(place).filter((c) => c.keys && !c.quiet).map((c) => (
          <li key={c.id}>{c.name[lang]}<Key of={c.keys![0]!} /></li>
        ))}
      </ul>
    </aside>
  );
}

function Parts({ recipe, setRecipe }: OverlayProps) {
  const { lang } = useKernel();
  const l = useL();
  const NAMES: Record<Slot | "look", string> = { home: l("首页", "Home"), map: l("地图", "Map"), card: l("卡片", "Card"), companion: l("随身小图", "Companion"), look: l("外观", "Look") };
  return (
    <aside class="over over--parts" aria-label={l("换方向、换模块", "Directions and parts")}>
      {shelf.directions.map((d) => (
        <button class="btn" key={d.id} onClick={() => setRecipe(d.recipe)}>{d.name[lang]}</button>
      ))}
      {([...SLOTS, "look"] as const).map((s) => (
        <fieldset key={s}>
          <legend>{NAMES[s]}</legend>
          {(s === "look" ? shelf.looks : shelf.parts[s]).map((x) => (
            <label key={x.id}><input type="radio" name={s} checked={recipe[s] === x.id} onChange={() => setRecipe({ ...recipe, [s]: x.id })} />{x.name[lang]} <small>{x.why[lang]}</small></label>
          ))}
        </fieldset>
      ))}
    </aside>
  );
}
