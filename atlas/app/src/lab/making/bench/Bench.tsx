import { useMemo, useState } from "preact/hooks";
import { KernelCtx, useL } from "../../kernel/hooks";
import { hrefOf } from "../../kernel/place";
import type { Atlas } from "../../kernel/protocol";
import { writeRecipe, type Recipe, type Shelf } from "../../kernel/recipe";
import { benchCommands } from "./commands";
import { Contract } from "./Contract";
import { KeyRow } from "./KeyRow";
import { Pick } from "./Pick";
import { Stage, type Chosen } from "./Stage";
import { Step } from "./Step";
import { useBench } from "./useBench";
import { usePartProps } from "./usePartProps";
import "./bench.css";

/** A small shell running on the page: change a part and everything else goes on. */
export function Bench({ atlas: real, shelf, recipe }: { atlas: Atlas; shelf: Shelf; recipe: Recipe }) {
  const l = useL();
  // the stage is one pane wide, whatever the window is
  const atlas = useMemo(() => ({ ...real, wide: false }), [real]);
  const [chosen, choose] = useState<Chosen>({ map: recipe.map, card: recipe.card });
  const [inside, setInside] = useState(false);
  const bench = useBench(atlas);
  const props = usePartProps(atlas, bench);
  const { kernel, place, run } = bench;
  const own = useMemo(() => new Set(benchCommands({ place: { at: "home" }, world: null, go: () => {}, map: () => null, card: () => null }).map((c) => c.id)), []);
  const whole = writeRecipe(shelf, { ...recipe, ...chosen }, location.search) + hrefOf(place);
  return (
    <section class="making-sec">
      <h2>{l("换一个零件", "Swap a part")}</h2>
      <p class="making-lead">
        {l(
          "下面跑着一个小外壳。它只认识旁边这份合同，不认识任何零件。换掉地图或读法，其余照常工作。合同每一行后面是它此刻的值，函数后面是最近一次调用。",
          "A small shell is running below. It knows the contract beside it and no part by name. Swap the map or the reader and the rest goes on working. After each line of the contract is its value right now; after a function, its latest call.",
        )}
      </p>
      <div class="making-bench">
        <div class="making-picks">
          <Pick name={l("地图", "Map")} slot="map" parts={shelf.parts.map} chosen={chosen.map} onChoose={(map) => choose({ ...chosen, map })} />
          <Pick name={l("读卡片", "Reading")} slot="card" parts={shelf.parts.card} chosen={chosen.card} onChoose={(card) => choose({ ...chosen, card })} />
        </div>
        <div
          class="making-run"
          onKeyDown={bench.onKeyDown}
          onFocusIn={(e) => setInside(!(e.target instanceof Element && e.target.closest(".making-enter")))}
          onFocusOut={(e) => setInside(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))}
        >
          <div class="making-stage" ref={bench.stage}>
            <KernelCtx.Provider value={kernel}>
              <Stage shelf={shelf} chosen={chosen} {...props} />
            </KernelCtx.Provider>
            {!inside && (
              <button class="making-enter" onClick={() => bench.stage.current?.querySelector<HTMLElement>(`[data-pane="${place.at}"]`)?.focus({ preventScroll: true })}>
                <span>{l("点这里开始操作", "Click to take the controls")}</span>
              </button>
            )}
          </div>
          <Step trip={bench.trip} place={place} />
          <KeyRow commands={kernel.commands} place={place} lang={real.lang} own={own} run={run} />
          <p>
            <a href={whole}>{l("用这两个零件打开整个网站", "Open the whole site with these two parts")}</a>
          </p>
        </div>
        <Contract map={props.map} card={props.card} calls={bench.calls} />
      </div>
    </section>
  );
}
