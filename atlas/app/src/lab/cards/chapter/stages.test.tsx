// The three readers in the real shell, on the fixture data: what the keys do, and what the journal remembers.
import { fireEvent, render, waitFor } from "@testing-library/preact";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureCards, fixtureJson, fixtureLoader } from "../../../testkit";
import type { CardLine, IndexDoc } from "../../../contract";
import { Journal } from "../../kernel/journal";
import { baseCommands } from "../../shell/base-commands";
import { Shell } from "../../shell/Shell";

const cards = fixtureJson<IndexDoc>("index.json").domains.flatMap((d) => (fixtureCards(d.id) as CardLine[]).map((c) => ({ d: d.id, c })));
const count = (x: { d: string; c: CardLine }) => cards.filter((y) => y.d === x.d && y.c.node === x.c.node).length;
const spot = cards.find((x) => count(x) >= 2)!;
const size = count(spot);

// which key means "next card" is the shell's to say
const commands = baseCommands({ place: { at: "home" }, go: () => {}, world: null, map: { current: null }, card: { current: null }, layer: null, setLayer: () => {}, journal: new Journal(null), toast: () => {}, lang: "zh", toggleTheme: () => {}, chooseLang: () => {} });
const NEXT = commands.find((c) => c.id === "next")!.keys![0]!;
const press = (key: string) => fireEvent.keyDown(document.body, { key });
const $ = (s: string) => document.querySelector(s);
const all = (s: string) => document.querySelectorAll(s).length;
const journal = () => JSON.parse(localStorage.getItem("trellis-lab-journal") ?? "{}");
async function open(card: string) {
  history.replaceState(null, "", `/lab.html?home=plain&map=outline&card=${card}&companion=rail&look=bench#/read/${spot.d}/${encodeURIComponent(spot.c.node)}`);
  render(<Shell loader={fixtureLoader()} />);
  await waitFor(() => expect($(`.${card}`)).toBeTruthy());
  await waitFor(() => expect($(".rail")).toBeTruthy());
}

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
beforeEach(() => localStorage.clear());

describe("the readers", () => {
  it("chapter: every card is on the page, E opens and closes, the key for the next card moves the mark and the URL, Shift+E opens all", async () => {
    await open("chapter");
    expect(all("[data-card]")).toBe(size);
    press(NEXT);
    if ($(".chapter .is-here") === $("[data-card]")) press(NEXT); // the title is a step of its own when the shell asks the part
    await waitFor(() => expect($(".chapter .is-here")).toBe(document.querySelectorAll("[data-card]")[1]));
    expect(decodeURIComponent(location.hash)).toContain($(".chapter .is-here")!.getAttribute("data-card")!);
    fireEvent.keyDown(document.body, { key: "E", shiftKey: true });
    await waitFor(() => expect(all(".chapter-gate")).toBe(0));
    expect(journal().prefs.open).toBe(true);
    press("e");
    await waitFor(() => expect(all(".chapter-gate")).toBe(1));
  });
  it("focus: Space opens, a mark goes on, the last mark shows the result", async () => {
    await open("focus");
    for (let i = 0; i < size; i++) {
      await waitFor(() => expect($(".focus-blank")).toBeTruthy());
      press("o"); // no mark before the answer has been seen
      expect($(".focus-blank")).toBeTruthy();
      press(" ");
      await waitFor(() => expect($(".focus-a")).toBeTruthy());
      press(i ? "o" : "u");
    }
    await waitFor(() => expect($(".focus-result")).toBeTruthy());
    expect(all(".focus-result li")).toBe(1);
    expect(Object.values(journal().tries).map((t) => (t as { g: number }).g).sort()).toEqual([1, ...Array(size - 1).fill(3)]);
  });
  it("talk: question, answer, stumble, and one record at the end", async () => {
    await open("talk");
    press(" ");
    for (let i = 0; i < size; i++) {
      await waitFor(() => expect($(".talk--say")).toBeTruthy());
      press(" ");
      await waitFor(() => expect($(".talk-answer")).toBeTruthy());
      press(i ? "o" : "u");
    }
    await waitFor(() => expect($(".talk-sum")).toBeTruthy());
    expect(journal().talks).toHaveLength(1);
    expect(journal().talks[0].missed).toHaveLength(1);
  });
});
