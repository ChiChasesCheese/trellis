import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { Commands, resolve } from "../../kernel/commands";
import { useL } from "../../kernel/hooks";
import { LAYERS, under, type Layer } from "./layers";
import { Pair } from "./Pair";

const HERE = { at: "home" } as const;
const escape = (commands: Commands) => {
  const out = resolve(commands.all(), "escape", HERE, null);
  if (out && "hit" in out) out.hit.run();
};
const painted = () => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done, 0)));

/** The kernel's own registry, filled in the old moment (after the paint) or the present one (before it). */
function useEscape(when: typeof useEffect) {
  const commands = useMemo(() => new Commands(), []);
  const [top, setTop] = useState<Layer>("panel");
  when(() => commands.add([{ id: "out", group: "go", name: { zh: "退一层", en: "One level out" }, keys: ["escape"], run: () => setTop(under(top)) }]), [commands, top]);
  return { commands, top, setTop };
}

/** Two real presses in one frame, sent to both. */
export function Escapes() {
  const l = useL();
  const old = useEscape(useEffect);
  const now = useEscape(useLayoutEffect);
  const busy = useRef(false);
  const names: Record<Layer, string> = { panel: l("面板", "Panel"), card: l("卡片", "Card"), map: l("地图", "Map") };
  const play = async () => {
    if (busy.current) return;
    busy.current = true;
    for (const x of [old, now]) x.setTop("panel");
    await painted();
    await painted();
    for (const x of [old, now]) {
      escape(x.commands);
      await Promise.resolve(); // the screen state has changed; the paint has not happened yet
      escape(x.commands);
    }
    busy.current = false;
  };
  const stack = (top: Layer) => (
    <ol class="making-stack">
      {LAYERS.map((x) => (
        <li key={x} aria-current={x === top || undefined} class={LAYERS.indexOf(x) < LAYERS.indexOf(top) ? "is-gone" : ""}>{names[x]}</li>
      ))}
    </ol>
  );
  return (
    <>
      <div aria-live="polite">
        <Pair before={stack(old.top)} after={stack(now.top)} />
      </div>
      <button class="btn" onClick={() => void play()}>{l("在同一帧里按两次 Esc", "Press Esc twice in one frame")}</button>
    </>
  );
}
