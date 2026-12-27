// One <audio>, made at the first press: nothing is fetched and nothing sounds before that, and never by itself after a reload.
import { useSyncExternalStore } from "preact/compat";
import type { Track } from "./tracks";

export interface Playing {
  track: string | null;
  state: "off" | "loading" | "on" | "failed";
  volume: number;
}
const KEY = "atlas.lab.music";
const saved = (): Pick<Playing, "track" | "volume"> => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Playing>;
    return { track: typeof v.track === "string" ? v.track : null, volume: typeof v.volume === "number" && v.volume >= 0 && v.volume <= 1 ? v.volume : 0.35 };
  } catch {
    return { track: null, volume: 0.35 };
  }
};

export class Player {
  private now: Playing = { ...saved(), state: "off" };
  private audio: HTMLAudioElement | null = null;
  private heard = new Set<() => void>();
  constructor(private make: () => HTMLAudioElement = () => new Audio()) {}

  get = (): Playing => this.now;
  subscribe = (f: () => void): (() => void) => (this.heard.add(f), () => void this.heard.delete(f));

  play = async (t: Track): Promise<void> => {
    const a = (this.audio ??= this.start());
    const src = `lab-music/${t.id}.m4a`;
    if (a.getAttribute("src") !== src) a.setAttribute("src", src);
    this.set({ track: t.id, state: "loading" });
    try {
      await a.play();
      if (typeof navigator !== "undefined" && "mediaSession" in navigator && typeof MediaMetadata === "function") navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.by });
    } catch (e) {
      // a press on another track, or on pause, before this one had begun: not a failure
      if ((e as Error).name !== "AbortError" && this.now.track === t.id) this.set({ state: "failed" });
    }
  };
  pause = (): void => {
    this.audio?.pause();
    this.set({ state: "off" });
  };
  /** the same track again pauses it */
  press = (t: Track): void => void (this.now.track === t.id && (this.now.state === "on" || this.now.state === "loading") ? this.pause() : this.play(t));
  loud = (volume: number): void => {
    if (this.audio) this.audio.volume = volume;
    this.set({ volume });
  };

  private start(): HTMLAudioElement {
    const a = this.make();
    a.loop = true;
    a.volume = this.now.volume;
    // the truth is what the browser does: headphones pulled out, the system's own pause key
    a.addEventListener("playing", () => this.set({ state: "on" }));
    a.addEventListener("pause", () => this.now.state === "on" && this.set({ state: "off" }));
    a.addEventListener("error", () => this.set({ state: "failed" }));
    return a;
  }
  private set(x: Partial<Playing>): void {
    this.now = { ...this.now, ...x };
    try {
      localStorage.setItem(KEY, JSON.stringify({ track: this.now.track, volume: this.now.volume }));
    } catch {
      // private windows: it plays all the same
    }
    this.heard.forEach((f) => f());
  }
}
export const player = new Player();
export const usePlaying = (p: Player = player): Playing => useSyncExternalStore(p.subscribe, p.get);
