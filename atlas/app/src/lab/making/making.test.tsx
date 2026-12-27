import { fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { beforeEach, describe, expect, it } from "vitest";
import { fixtureLoader } from "../../testkit";
import { Shell } from "../shell/Shell";
import { literal, startDomain, valueText } from "./bench/trace";
import { under } from "./replay/layers";
import { drawing } from "./replay/sketch";

beforeEach(() => {
  localStorage.clear();
  history.replaceState(null, "", "/lab.html?d=base#/making");
});
const open = async () => {
  render(<Shell loader={fixtureLoader()} />);
  await screen.findByRole("heading", { level: 1 });
  await waitFor(() => expect(document.querySelector(".making-stage .outline button")).toBeTruthy());
  const pane = document.querySelector<HTMLElement>('[data-pane="map"]')!;
  const press = (key: string) => fireEvent.keyDown(document.activeElement ?? document.body, { key });
  return { pane, press, address: () => document.querySelector(".making-step pre")!.textContent!.split("\n").at(-1)! };
};

describe("the shell on the page", () => {
  it("walks by keyboard, tells the way, and never moves the real address", async () => {
    const { pane, press, address } = await open();
    pane.focus();
    press("j");
    await waitFor(() => expect(address()).toMatch(/^#\/map\/[^/]+\/.+/));
    press("m");
    await waitFor(() => expect(document.querySelector(".making-stage .single")).toBeTruthy());
    expect(document.querySelector(".making-step pre")!.textContent).toContain('{ do: "flip" }');
    expect(address()).toMatch(/^#\/read\//);
    expect(document.activeElement).toBe(document.querySelector('[data-pane="card"]'));
    for (let i = 0; i < 5; i++) press("Escape");
    await waitFor(() => expect(address()).toBe("#/map"));
    expect(location.hash).toBe("#/making");
  });
  it("lets a part register its own commands beside the shell's", async () => {
    history.replaceState(null, "", "/lab.html?home=plain&map=outline&card=chapter&companion=none&look=bench#/making");
    const { pane, press } = await open();
    pane.focus();
    press("j");
    press("m");
    const list = await screen.findByRole("group", { name: "零件带来的操作" });
    expect(within(list).getAllByRole("button").length).toBeGreaterThan(1);
  });
  it("shows the contract with what the part was given and what it called", async () => {
    await open();
    const contract = within(document.querySelector<HTMLElement>(".making-contract")!);
    expect(contract.getByText("interface MapProps {")).toBeTruthy();
    fireEvent.click(document.querySelector(".making-stage .outline button")!);
    await waitFor(() => expect(document.querySelector(".making-member.is-last")!.textContent).toContain("onSelect"));
  });
  it("two quick Escapes: the old way stops at the card, the present one reaches the map", async () => {
    await open();
    fireEvent.click(screen.getByRole("button", { name: /Esc 两次|两次 Esc/ }));
    const tops = () => [...document.querySelectorAll(".making-stack [aria-current]")].map((e) => e.textContent);
    await waitFor(() => expect(tops()).toEqual(["卡片", "地图"]));
  });
});

describe("small pure parts", () => {
  it("writes values as source", () => {
    expect(literal({ at: "map", domain: null, gone: undefined })).toBe('{ at: "map", domain: null }');
    expect(valueText([1, 2])).toBe("[2]");
    expect(valueText(() => 1)).toBe("");
  });
  it("starts with the furthest studied of the small subjects", () => {
    expect(startDomain([{ id: "big", cards: 900, reach: 1 }, { id: "a", cards: 40, reach: 0.1 }, { id: "b", cards: 50, reach: 0.4 }])).toBe("b");
    expect(startDomain([{ id: "big", cards: 900, reach: 1 }])).toBe("big");
    expect(startDomain([])).toBe(null);
  });
  it("Esc stops at the map, and both drawings hold the same shapes", () => {
    expect([under("panel"), under("card"), under("map")]).toEqual(["card", "map", "map"]);
    const bare = (s: string) => s.replace(/ style="[^"]*"| (fill|stroke)="[^"]*"/g, "");
    expect(bare(drawing("style", ["a", "b"]))).toBe(bare(drawing("attribute", ["a", "b"])));
  });
});
