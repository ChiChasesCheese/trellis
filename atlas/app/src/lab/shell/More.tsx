import { useKernel, useL } from "../kernel/hooks";
import type { OverlayProps } from "./Overlays";
import { Sheet } from "./Sheet";

const SHOWN = ["home", "subjects", "prereqs", "mark", "undo", "sync", "parts", "music", "theme", "lang", "making", "keys"];

/** A phone has no room for the bar's tools and no keys: the same commands, as a list. */
export function More({ place, setLayer }: OverlayProps) {
  const l = useL();
  const { commands, lang } = useKernel();
  const live = commands.live(place);
  return (
    <Sheet title={l("更多", "More")} onClose={() => setLayer(null)}>
      <ul class="more">
        {SHOWN.map((id) => live.find((c) => c.id === id)).map((c) => c && (
          <li key={c.id}><button onClick={() => (setLayer(null), void c.run())}>{c.name[lang]}</button></li>
        ))}
      </ul>
    </Sheet>
  );
}
