import type { Command } from "../kernel/commands";
import { useKernel } from "../kernel/hooks";
import type { Recipe } from "../kernel/recipe";
import { Music } from "../music/Music";
import { Sync } from "../sync/Sync";
import { Key } from "../ui/Key";
import { Keys } from "./Keys";
import { Links } from "./Links";
import { More } from "./More";
import { Palette } from "./Palette";
import { Parts } from "./Parts";
import type { StageProps } from "./Stages";

/** what lies over the page; one at a time, Esc closes it */
export type Layer = "palette" | "keys" | "parts" | "links" | "more" | "music" | "sync" | null;

export interface OverlayProps extends StageProps {
  setLayer: (l: Layer) => void;
  setRecipe: (r: Recipe) => void;
}
const LAYERS = { palette: Palette, keys: Keys, parts: Parts, links: Links, more: More, music: Music, sync: Sync };

export function Overlays({ layer, following, ...p }: OverlayProps & { layer: Layer; following: Command[] | null }) {
  const Open = layer && LAYERS[layer];
  return (
    <>
      {Open && <Open {...p} />}
      {following && <Following next={following} />}
    </>
  );
}

/** After G: where the next key goes. */
function Following({ next }: { next: Command[] }) {
  const { lang } = useKernel();
  return (
    <ul class="following" aria-hidden="true">
      {next.map((c) => (
        <li key={c.id}>
          {c.name[lang]}
          <Key of={c.keys!.find((k) => k.includes(" "))!.split(" ")[1]!} />
        </li>
      ))}
    </ul>
  );
}
