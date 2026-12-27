import { useEffect, useState } from "preact/hooks";
import type { Command, Commands } from "../../kernel/commands";
import { useL } from "../../kernel/hooks";
import type { Place } from "../../kernel/place";
import type { Lang } from "../../../contract";
import { Key } from "../../ui/Key";

interface Props {
  commands: Commands;
  place: Place;
  lang: Lang;
  /** ids of the commands the small shell registers itself */
  own: ReadonlySet<string>;
  run: (combo: string, act: Command["run"]) => void;
}

/** The registry, printed. The same entries answer the keys, so a button and its key cannot differ. */
export function KeyRow({ commands, place, lang, own, run }: Props) {
  const l = useL();
  // only this list redraws when the registry changes: redrawing the parts would make them register again, for ever
  const [, redraw] = useState(0);
  useEffect(() => (redraw((n) => n + 1), commands.subscribe(() => redraw((n) => n + 1))), [commands]);
  const all = commands.all().filter((c) => c.keys?.length && !c.quiet);
  const row = (cs: Command[], name: string) =>
    cs.length > 0 && (
      <div class="making-keys" role="group" aria-label={name}>
        <span>{name}</span>
        <div>{cs.map((c) => {
          const live = !c.when || c.when(place);
          return (
            <button key={c.id} class="btn" aria-disabled={!live} onClick={() => live && run(c.keys![0]!, c.run)}>
              {c.name[lang]}
              <Key of={c.keys![0]!} />
            </button>
          );
        })}</div>
      </div>
    );
  return (
    <>
      {row(all.filter((c) => own.has(c.id)), l("外壳的操作", "From the shell"))}
      {row(all.filter((c) => !own.has(c.id)), l("零件带来的操作", "From the part"))}
    </>
  );
}
