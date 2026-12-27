import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { DomainDoc, IndexDoc } from "../../../contract";
import { createLoader } from "../../../loader";
import { BASE, fakeFetch, fixtureJson } from "../../../testkit";
import { buildTree } from "../../../tree";
import { Commands } from "../../kernel/commands";
import { KernelCtx } from "../../kernel/hooks";
import { Journal } from "../../kernel/journal";
import { hrefOf, step, type Move } from "../../kernel/place";
import type { Atlas } from "../../kernel/protocol";
import { trailOf } from "../../kernel/trail";
import Desk from "./index";

const index = fixtureJson<IndexDoc>("index.json");
const id = index.domains.find((d) => d.cards > 2)!.id;
const trail = trailOf(buildTree(fixtureJson<DomainDoc>(`d/${id}.json`).nodes));

function open(journal = new Journal(null), overrides = {}) {
  const fetchImpl = fakeFetch(overrides);
  const loader = createLoader({ base: BASE, external: false }, { fetchImpl, delayMs: 1 });
  const commands = new Commands();
  const moves: Move[] = [];
  const atlas: Atlas = { site: fixtureJson("site.json"), index, daily: fixtureJson("daily.json"), external: false, lang: "zh", skin: "", dark: false, still: true, wide: true };
  const page = () => (
    <KernelCtx.Provider value={{ loader, commands, journal, lang: "zh", toast: () => {} }}>
      <Desk atlas={atlas} go={(m) => void moves.push(m)} href={(m) => hrefOf(step({ at: "home" }, m))} />
    </KernelCtx.Provider>
  );
  render(page());
  return { commands, moves, fetchImpl, journal, page };
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("desk", () => {
  it("tells a stranger what this is and gives real places to try, for one subject's download", async () => {
    const { fetchImpl } = open();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(fixtureJson<{ title: string }>("site.json").title);
    expect((await screen.findByRole("link", { name: "读一组卡片" })).getAttribute("href")).toMatch(/^#\/read\//);
    expect(screen.getByRole("link", { name: "看它是怎么做出来的" }).getAttribute("href")).toBe("#/making");
    expect(fetchImpl.calls.filter((c) => c.startsWith("d/"))).toHaveLength(1);
  });
  it("starts a returning reader at the leaf they left, and remembers a route across the visit", async () => {
    const journal = new Journal(null);
    journal.visit(id, trail[0]!.id, trail[0]!.title);
    const { commands, moves, page } = open(journal);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(trail[0]!.title);
    commands.run("desk-resume");
    expect(moves.at(-1)).toMatchObject({ do: "read", domain: id, node: trail[0]!.id });

    const start = await screen.findByRole("button", { name: /^开始/ });
    const first = document.querySelector(".desk-route h3")!.textContent;
    fireEvent.click(start);
    const went = moves.at(-1) as { node: string };
    cleanup();
    journal.visit(id, went.node, first!);
    render(page());
    expect(await screen.findByRole("heading", { name: "这次的路线" })).toBeTruthy();
    expect(document.querySelector(".desk-route h3")!.textContent).toBe(first);
    expect(screen.getByText("打开过")).toBeTruthy();
  });
  it("has one route with the bar: put away there, it is gone here, and undo brings it back", async () => {
    const journal = new Journal(null);
    journal.visit(id, trail[0]!.id, trail[0]!.title);
    const { page } = open(journal);
    const begin = await screen.findByRole("button", { name: /^开始/ });
    const swap = document.querySelector<HTMLElement>(".desk-route li .btn")!;
    expect(swap.getAttribute("aria-label")).toContain(swap.textContent!);
    fireEvent.click(begin);
    expect(journal.get().route!.stops.length).toBeGreaterThan(0);
    expect(localStorage.getItem("trellis-lab-desk") ?? "").not.toContain("legs");
    cleanup();
    journal.set(() => ({ route: null }), "route"); // × in the bar
    render(page());
    expect(await screen.findByRole("button", { name: /^开始/ })).toBeTruthy();
    journal.undo();
    expect(await screen.findByRole("button", { name: /^接着走/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "换一条路线" }));
    expect(journal.get().route).toBeNull();
    expect(await screen.findByRole("button", { name: /^开始/ })).toBeTruthy();
  });
  it("is not blanked by what an older or broken page saved", async () => {
    for (const raw of ["{{", "null", "7", '{"budget":40,"begun":{"at":9999999999999,"legs":[{}]}}']) {
      localStorage.setItem("trellis-lab-desk", raw);
      open();
      expect(await screen.findByRole("button", { name: /^开始/ })).toBeTruthy();
      cleanup();
    }
  });
  it("offers a retry when the subject does not load", async () => {
    open(new Journal(null), { [`d/${id}.json`]: 404, ...Object.fromEntries(index.domains.map((d) => [`d/${d.id}.json`, 404])) });
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("重试"));
  });
});
