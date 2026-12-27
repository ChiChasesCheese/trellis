import { useEffect, useState } from "preact/hooks";
import type { MapProps } from "../../kernel/protocol";
import { useCommands } from "../../kernel/hooks";
import { LENSES, type LensId } from "./lens";
import { Phone } from "./Phone";
import { Sheet } from "./Sheet";
import "./shelves.css";

const NARROW = "(max-width: 700px)";
function useNarrow(): boolean {
  const get = () => typeof matchMedia === "function" && matchMedia(NARROW).matches;
  const [is, set] = useState(get);
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const m = matchMedia(NARROW);
    const on = () => set(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return is;
}
/** kept while the page is open, so a detour through another map does not lose the question */
let kept: LensId = "studied";

export default function Shelves(p: MapProps) {
  const [lens, set] = useState<LensId>(kept);
  const onLens = (l: LensId) => set((kept = l));
  useCommands(
    () => [{ id: "shelves-lens", group: "map", name: { zh: "换一种看法：学过的、记得住的、现在能学的…", en: "Change what the marks show" }, keys: ["l"], when: (q) => q.at === "map", run: () => onLens(LENSES[(LENSES.findIndex((x) => x.id === lens) + 1) % LENSES.length]!.id) }],
    [lens],
  );
  return useNarrow() ? <Phone {...p} lens={lens} onLens={onLens} /> : <Sheet {...p} lens={lens} onLens={onLens} />;
}
