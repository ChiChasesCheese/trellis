// What the readers owe the journal, in the real shell: a mark is shown only while the journal holds it, every reader knows
// what was marked since the leaf was opened, and a new leaf opens at its title.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureCards, fixtureJson, fixtureLoader } from "../../../testkit";
import type { CardLine, DomainDoc, IndexDoc } from "../../../contract";
import { buildTree } from "../../../tree";
import { trailOf } from "../../kernel/trail";
import { Shell } from "../../shell/Shell";

const spots = fixtureJson<IndexDoc>("index.json").domains.flatMap(({ id }) => {
  const cards = fixtureCards(id) as CardLine[];
  const trail = trailOf(buildTree(fixtureJson<DomainDoc>(`d/${id}.json`).nodes));
  return trail.map((n, i) => ({ d: id, node: n.id, next: trail[i + 1]?.id ?? null, size: cards.filter((c) => c.node === n.id).length }));
});
const spot = spots.find((s) => s.size >= 2 && s.next)!;

const press = (key: string, more = {}) => void act(() => void fireEvent.keyDown(document.body, { key, ...more }));
const undo = () => press("z", { metaKey: true });
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
const pressed = () => document.querySelectorAll('[aria-pressed="true"]:not(.flip button)').length;
const journal = () => JSON.parse(localStorage.getItem("trellis-lab-journal") ?? "{}");
async function open(card: string, node = spot.node) {
  cleanup();
  history.replaceState(null, "", `/lab.html?home=desk&map=outline&card=${card}&companion=none&look=bench#/read/${spot.d}/${encodeURIComponent(node)}`);
  render(<Shell loader={fixtureLoader()} />);
  await waitFor(() => expect($(`.${card}`)).toBeTruthy());
}

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
beforeEach(() => (localStorage.clear(), sessionStorage.clear()));
afterEach(cleanup);

describe("a leaf opens at its title", () => {
  it("whatever the last leaf was scrolled to", async () => {
    await open("chapter");
    document.documentElement.scrollTop = 900;
    press("]");
    await waitFor(() => expect(decodeURIComponent(location.hash)).toContain(spot.next!));
    await waitFor(() => expect($(".chapter h1")).toBeTruthy());
    expect(document.documentElement.scrollTop).toBe(0);
    expect($("[data-card]")!.className).toContain("is-here");
  });
});

describe("marks", () => {
  it("focus: undo lets go of the button, and of the result", async () => {
    await open("focus");
    for (let i = 0; i < spot.size; i++) {
      await waitFor(() => expect($(".focus-blank")).toBeTruthy());
      press(" ");
      await waitFor(() => expect($(".focus-a")).toBeTruthy());
      press("u");
    }
    await waitFor(() => expect($(".focus-result")).toBeTruthy());
    undo();
    await waitFor(() => expect($(".focus-result")).toBeNull());
    expect($(".focus-a")).toBeTruthy();
    expect(pressed()).toBe(0);
    press("o");
    await waitFor(() => expect(document.querySelectorAll(".focus-result li")).toHaveLength(spot.size - 1));
  });
  it("a card marked in the chapter is marked and open in focus, and the other way round", async () => {
    await open("chapter");
    if ($(".is-here .chapter-gate")) press("e");
    await waitFor(() => expect($(".is-here .chapter-marks")).toBeTruthy());
    press("i");
    await waitFor(() => expect(pressed()).toBe(1));
    await open("focus");
    await waitFor(() => expect($(".focus-a")).toBeTruthy());
    expect($('.focus-marks [aria-pressed="true"]')!.textContent).toContain("一部分");
    press("o");
    await open("chapter");
    await waitFor(() => expect($(".chapter-marks [aria-pressed=true]")?.textContent).toContain("想起来了"));
  });
  it("a mark from before another leaf was read is not an answer now", async () => {
    await open("focus");
    press(" ");
    await waitFor(() => expect($(".focus-a")).toBeTruthy());
    press("u");
    await new Promise((r) => setTimeout(r, 5));
    await open("focus", spot.next!);
    await new Promise((r) => setTimeout(r, 5));
    await open("focus");
    expect($(".focus-blank")).toBeTruthy();
    expect(pressed()).toBe(0);
  });
});

describe("a rehearsal", () => {
  const say = async (key: string) => {
    await waitFor(() => expect($(".talk--say")).toBeTruthy());
    press(" ");
    await waitFor(() => expect($(".talk-answer")).toBeTruthy());
    press(key);
  };
  it("finished by mistake can be taken back, and finished again", async () => {
    await open("talk");
    press(" ");
    for (let i = 0; i < spot.size; i++) await say("u");
    await waitFor(() => expect($(".talk-sum")).toBeTruthy());
    expect(journal().talks).toHaveLength(1);
    expect(sessionStorage.length).toBe(0);
    fireEvent.click(await screen.findByRole("button", { name: "撤销" }));
    await waitFor(() => expect($(".talk-answer")).toBeTruthy());
    expect(journal().talks).toHaveLength(0);
    press("o");
    await waitFor(() => expect($(".talk-sum")).toBeTruthy());
    expect(journal().talks).toHaveLength(1);
    expect(journal().talks[0].missed).toHaveLength(spot.size - 1);
  });
  it("counts the time spoken, however often the shell renders meanwhile", async () => {
    const node = spots.find((x) => x.d === spot.d && x.size > 0 && x.node !== spot.node && x.node !== spot.next)!.node; // rehearsals outlive a test
    await open("talk", node);
    press(" ");
    await waitFor(() => expect($(".talk--say")).toBeTruthy());
    press("b"); // a bookmark: the shell renders again and hands over new functions
    await act(() => new Promise((r) => setTimeout(r, 60)));
    press(" ");
    await waitFor(() => expect($(".talk-answer")).toBeTruthy());
    const kept = JSON.parse(sessionStorage.getItem(`trellis-lab-talk:${spot.d}/${node}`)!);
    expect(Object.values<number>(kept.laps)[0]).toBeGreaterThanOrEqual(55);
  });
  it("is kept for a reload while it runs, and damaged data does no harm", async () => {
    sessionStorage.setItem(`trellis-lab-talk:${spot.d}/${spot.next}`, '{"phase":"say","plan":[null],"laps":7}');
    await open("talk", spot.next!);
    expect($(".talk-ready")).toBeTruthy();
    press(" ");
    await waitFor(() => expect($("textarea")).toBeTruthy());
    fireEvent.input($("textarea")!, { target: { value: "三句话" } });
    expect(JSON.parse(sessionStorage.getItem(`trellis-lab-talk:${spot.d}/${spot.next}`)!)).toMatchObject({ phase: "say", notes: expect.any(Object) });
    expect(sessionStorage.getItem(`trellis-lab-talk:${spot.d}/${spot.next}`)).toContain("三句话");
  });
});
