import { beforeEach, describe, expect, it, vi } from "vitest";
import { Player } from "./player";
import { TRACKS } from "./tracks";

const [a, b] = TRACKS as [(typeof TRACKS)[0], (typeof TRACKS)[0]];
function fake(play: () => Promise<void> = async () => undefined) {
  const el = document.createElement("audio");
  el.play = vi.fn(async () => (await play(), void el.dispatchEvent(new Event("playing"))));
  el.pause = vi.fn(() => void el.dispatchEvent(new Event("pause")));
  return el;
}
beforeEach(() => localStorage.clear());

describe("music", () => {
  it("makes no player and fetches nothing before the first press", () => {
    const make = vi.fn(() => fake());
    const p = new Player(make);
    p.loud(0.5);
    p.pause();
    expect(make).not.toHaveBeenCalled();
    expect(p.get().state).toBe("off");
  });
  it("plays, changes track on the same player, and pauses on a second press", async () => {
    const el = fake();
    const p = new Player(() => el);
    await p.play(a);
    expect(p.get()).toMatchObject({ track: a.id, state: "on" });
    expect(el.loop).toBe(true);
    await p.play(b);
    expect(el.getAttribute("src")).toBe(`lab-music/${b.id}.m4a`);
    p.press(b);
    expect(p.get()).toMatchObject({ track: b.id, state: "off" });
  });
  it("follows a pause that came from outside", async () => {
    const el = fake();
    const p = new Player(() => el);
    await p.play(a);
    el.dispatchEvent(new Event("pause"));
    expect(p.get().state).toBe("off");
  });
  it("says when it cannot play, but not when another press cut in", async () => {
    const no = new Player(() => fake(() => Promise.reject(new DOMException("no", "NotSupportedError"))));
    await no.play(a);
    expect(no.get().state).toBe("failed");
    const cut = new Player(() => fake(() => Promise.reject(new DOMException("cut", "AbortError"))));
    await cut.play(a);
    expect(cut.get().state).not.toBe("failed");
  });
  it("remembers the track and the volume, never that it was playing", async () => {
    const p = new Player(() => fake());
    await p.play(a);
    p.loud(0.8);
    expect(new Player().get()).toEqual({ track: a.id, state: "off", volume: 0.8 });
    localStorage.setItem("atlas.lab.music", '{"volume":9,"track":3}');
    expect(new Player().get()).toEqual({ track: null, state: "off", volume: 0.35 });
  });
});
