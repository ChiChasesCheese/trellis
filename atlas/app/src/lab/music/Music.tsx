import { useKernel, useL } from "../kernel/hooks";
import type { OverlayProps } from "../shell/Overlays";
import { Sheet } from "../shell/Sheet";
import { player, usePlaying } from "./player";
import { HERE } from "./tracks";
import "./music.css";

/** A list to try: press one, press another, keep reading. Closing the panel does not stop the music. */
export function Music({ setLayer }: Pick<OverlayProps, "setLayer">) {
  const l = useL();
  const { lang } = useKernel();
  const { track, state, volume } = usePlaying();
  return (
    <Sheet title={l("音乐", "Music")} onClose={() => setLayer(null)}>
      <ul class="tracks">
        {HERE.map((t) => {
          const mine = t.id === track;
          const on = mine && (state === "on" || state === "loading");
          return (
            <li key={t.id} class={on ? "is-on" : ""}>
              <button aria-pressed={on} onClick={() => player.press(t)}>
                <i class={on ? "is-pause" : "is-play"} aria-hidden="true" />
                <b lang="en">{t.title}</b>
                <span>{mine && state === "failed" ? l("放不出来，再点一次试试", "It would not play. Press again") : mine && state === "loading" ? l("正在取", "Loading") : t.feel[lang]}</span>
              </button>
              <small>
                <a href={t.page} target="_blank" rel="noreferrer">{t.by}</a>
                {l("，", ", ")}
                {t.licence === "CC0" ? "CC0" : <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">{t.licence}</a>}
                {t.cut && l("，", ", ") + t.cut[lang]}
              </small>
            </li>
          );
        })}
      </ul>
      <label class="loud">
        {l("音量", "Volume")}
        <input type="range" min="0" max="1" step="0.05" value={volume} aria-valuetext={`${Math.round(volume * 100)}%`} onInput={(e) => player.loud(Number(e.currentTarget.value))} />
      </label>
      <p class="tracks-note">{l("关掉这个面板，音乐接着放。刷新后不会自己响。", "Close this panel and the music goes on. It never starts by itself after a reload.")}</p>
    </Sheet>
  );
}

/** In the bar: silent it is a note, playing it names the track, so that whoever hears it can find where to stop it. */
export function MusicButton({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  const l = useL();
  const { track, state } = usePlaying();
  if (!HERE.length) return null;
  const on = state === "on" || state === "loading" ? HERE.find((t) => t.id === track) : undefined;
  return (
    <button class={`btn btn--music${on ? " is-on" : ""}`} aria-expanded={open} onClick={onOpen} aria-label={on ? l(`音乐，正在放 ${on.title}`, `Music, playing ${on.title}`) : l("音乐", "Music")}>
      <i aria-hidden="true">♪</i>
      {on && <span aria-hidden="true" lang="en">{on.title}</span>}
    </button>
  );
}
