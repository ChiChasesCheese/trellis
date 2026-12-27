import { useKernel } from "../../kernel/hooks";
import type { Part, Slot } from "../../kernel/protocol";

interface Props<S extends Slot> {
  name: string;
  slot: S;
  parts: Part<S>[];
  chosen: string;
  onChoose: (id: string) => void;
}

/** One place in the shell and the parts that fit it, with the price the chosen one names itself. */
export function Pick<S extends Slot>({ name, slot, parts, chosen, onChoose }: Props<S>) {
  const { lang } = useKernel();
  return (
    <fieldset class="making-pick">
      <legend>{name}</legend>
      <div>
        {parts.map((p) => (
          <label key={p.id}>
            <input type="radio" name={`making-${slot}`} checked={p.id === chosen} onChange={() => onChoose(p.id)} />
            <span>{p.name[lang]}</span>
          </label>
        ))}
      </div>
      <p>{parts.find((p) => p.id === chosen)?.why[lang]}</p>
    </fieldset>
  );
}
