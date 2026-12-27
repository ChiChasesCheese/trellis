import type { IndexDomain } from "../../../contract";
import { pick, useL } from "../../kernel/hooks";
import type { Atlas } from "../../kernel/protocol";
import { Key } from "../../ui/Key";
import { LENSES, lensOf, type LensId, type Mark } from "./lens";
import { heightOf } from "./skin";

export const Sample = ({ mark, lens }: { mark: Mark; lens: LensId }) => (
  <i class={`shelves-sample m-${mark}`} style={{ height: `${Math.round(10 * heightOf(mark, lens))}px` }} aria-hidden="true" />
);

/** Switches the question the marks answer, and says in words what they mean. */
export function Legend({ atlas, lens, onLens, about }: { atlas: Atlas; lens: LensId; onLens: (l: LensId) => void; about: IndexDomain | null }) {
  const l = useL();
  const weak = about ? (about.weak_count ?? 0) : atlas.index.domains.reduce((s, d) => s + (d.weak_count ?? 0), 0);
  return (
    <>
      <fieldset class="shelves-lens">
        <legend class="sr">{l("标记表示什么", "What the marks show")}</legend>
        {LENSES.map((x) => (
          <label key={x.id}>
            <input type="radio" name="shelves-lens" checked={x.id === lens} onChange={() => onLens(x.id)} />
            <span>{pick(x.name, atlas.lang)}</span>
          </label>
        ))}
        <Key of="l" />
      </fieldset>
      <p class="shelves-key" aria-live="polite">
        {lens === "repair" && weak === 0 ? (
          <span>{l("现在没有要补的。", "Nothing to repair now.")}</span>
        ) : (
          lensOf(lens).key.map((k) => (
            <span key={k.mark}>
              <Sample mark={k.mark} lens={lens} />
              {pick(k.means, atlas.lang)}
            </span>
          ))
        )}
      </p>
    </>
  );
}
