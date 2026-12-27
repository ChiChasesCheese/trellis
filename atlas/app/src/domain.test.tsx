import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";
import { createLoader } from "./loader";
import { SOURCE, fakeFetch, fixtureLoader, type Overrides } from "./testkit";

// How the domain page behaves for a reader who moves around it: titles, focus, what is announced, keys, failures.

function media(width: number) {
  window.matchMedia = ((q: string) => {
    const max = /max-width: (\d+)px/.exec(q);
    return { matches: !!max && width <= Number(max[1]), media: q, addEventListener() {}, removeEventListener() {} };
  }) as unknown as typeof matchMedia;
}

const go = (h: string) =>
  act(async () => {
    location.hash = h;
    await new Promise((r) => setTimeout(r, 5));
  });

const status = () => document.querySelector(".announce")?.textContent ?? "";
const search = () => screen.getByLabelText("在当前领域里搜索节点和卡片") as HTMLInputElement;
const app = (overrides: Overrides = {}) => render(<App loader={fixtureLoader(overrides)} />);
const row = (name: RegExp) => screen.getByRole("button", { name }).closest('[role="row"]') as HTMLElement;

beforeEach(async () => {
  media(600);
  location.hash = "#/";
  localStorage.clear();
  await new Promise((r) => setTimeout(r, 5));
});

describe("a route change", () => {
  it("names the page after the node, or the card, then the domain and the site", async () => {
    await go("#/d/alpha");
    app();
    await waitFor(() => expect(document.title).toBe("甲 Alpha · Trellis 样例"));
    await go("#/d/alpha/n/basics.two");
    await waitFor(() => expect(document.title).toBe("第二课 · 甲 Alpha · Trellis 样例"));
    await go("#/d/alpha/c/alpha-one-3");
    await waitFor(() => expect(document.title).toBe("第一课问题 3 · 甲 Alpha · Trellis 样例"));
  });

  it("leaves focus alone on first load, then moves it to the new heading", async () => {
    await go("#/d/alpha/n/basics.one");
    app();
    await waitFor(() => expect(document.title).toContain("第一课"));
    expect(document.activeElement).toBe(document.body);
    await go("#/d/alpha/n/basics.two");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("第二课"));
    await go("#/d/alpha/c/alpha-one-3");
    await waitFor(() => expect(document.activeElement?.tagName).toBe("H2"));
    expect(document.activeElement!.textContent).toBe("第一课问题 3");
    await go("#/d/alpha");
    await waitFor(() => expect(document.activeElement?.tagName).toBe("H1"));
  });

  it("does not take focus from the search box", async () => {
    await go("#/d/alpha");
    app();
    await screen.findByRole("treegrid");
    search().focus();
    await go("#/d/alpha/n/basics.two");
    await waitFor(() => expect(document.title).toContain("第二课"));
    expect(document.activeElement).toBe(search());
  });

  it("keeps the rail: the same list, its scroll position and the focused link", async () => {
    await go("#/d/alpha");
    app();
    await screen.findByRole("treegrid");
    const rail = document.querySelector(".rail-list") as HTMLElement;
    rail.scrollTop = 40;
    const link = within(rail).getByRole("link", { name: /乙/ });
    link.focus();
    await go(link.getAttribute("href")!);
    await waitFor(() => expect(document.title).toContain("乙"));
    expect(document.querySelector(".rail-list")).toBe(rail);
    expect(rail.scrollTop).toBe(40);
    expect(document.activeElement).toBe(link);
  });

  it("is announced by one status that stays; the panes are not live regions", async () => {
    await go("#/d/alpha");
    app();
    await screen.findByRole("treegrid");
    const region = document.querySelector(".announce")!;
    expect(region.getAttribute("role")).toBe("status");
    await go("#/d/alpha/n/basics.two");
    await waitFor(() => expect(status()).toBe("第二课，学过 0 / 2"));
    expect(document.querySelector(".pane[aria-live]")).toBeNull();
    await go("#/d/alpha/c/alpha-one-3");
    await waitFor(() => expect(status()).toBe("第一课问题 3，3 / 4"));
    expect(document.querySelector(".pane[aria-live]")).toBeNull();
    expect(document.querySelector(".announce")).toBe(region);
  });

  it("announces how many results a search has", async () => {
    await go("#/d/alpha");
    app();
    await screen.findByRole("treegrid");
    fireEvent.input(search(), { target: { value: "问题 4" } });
    await waitFor(() => expect(status()).toBe("1 处"));
    fireEvent.input(search(), { target: { value: "完全没有这个词" } });
    await waitFor(() => expect(status()).toBe("0 处"));
  });
});

describe("search box", () => {
  it("ignores Enter, arrows and Escape while an input method is composing", async () => {
    await go("#/d/alpha");
    app();
    await screen.findByRole("treegrid");
    fireEvent.input(search(), { target: { value: "第一课" } });
    await waitFor(() => expect(document.querySelectorAll(".res-row").length).toBeGreaterThan(1));
    const on = () => [...document.querySelectorAll(".res-row")].findIndex((r) => r.classList.contains("res-row--on"));
    for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
      for (const key of ["ArrowDown", "Enter", "Escape"]) fireEvent.keyDown(search(), { key, ...init });
    }
    await new Promise((r) => setTimeout(r, 20));
    expect(on()).toBe(0);
    expect(search().value).toBe("第一课");
    expect(location.hash).toBe("#/d/alpha");
  });

  it("is a combobox over a listbox: the active row is named by the box", async () => {
    await go("#/d/alpha");
    app();
    await screen.findByRole("treegrid");
    fireEvent.input(search(), { target: { value: "第一课" } });
    await waitFor(() => expect(document.querySelectorAll(".res-row").length).toBeGreaterThan(1));
    const box = screen.getByRole("combobox", { name: "在当前领域里搜索节点和卡片" });
    const list = screen.getByRole("listbox");
    expect(box).toBe(search());
    expect(box.getAttribute("aria-expanded")).toBe("true");
    expect(box.getAttribute("aria-controls")).toBe(list.id);
    const options = within(list).getAllByRole("option");
    expect(box.getAttribute("aria-activedescendant")).toBe(options[0]!.id);
    expect(options[0]!.getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(box, { key: "ArrowDown" });
    await waitFor(() => expect(box.getAttribute("aria-activedescendant")).toBe(options[1]!.id));
    fireEvent.input(box, { target: { value: "" } });
    await waitFor(() => expect(box.hasAttribute("aria-activedescendant")).toBe(false));
    expect(box.getAttribute("aria-expanded")).not.toBe("true");
  });
});

describe("failures", () => {
  it("a card whose files fail says so, and retry works", async () => {
    const overrides: Overrides = { "d/alpha/cards/basics.jsonl": 500, "d/alpha/cards.jsonl": 500 };
    await go("#/d/alpha/c/alpha-one-3");
    render(<App loader={createLoader(SOURCE, { fetchImpl: fakeFetch(overrides), delayMs: 1 })} />);
    const retry = await screen.findByRole("button", { name: "重试" });
    expect(document.querySelector(".pane")!.textContent).toContain("数据没读到");
    delete overrides["d/alpha/cards/basics.jsonl"];
    delete overrides["d/alpha/cards.jsonl"];
    fireEvent.click(retry);
    await waitFor(() => expect(document.querySelector(".pane .ix-q")?.textContent).toContain("第一课问题 3"));
  });

  it("a card id that where.json lacks does not download the domain", async () => {
    await go("#/d/alpha/c/nope");
    const f = fakeFetch();
    render(<App loader={createLoader(SOURCE, { fetchImpl: f, delayMs: 1 })} />);
    expect(await screen.findByText("没有找到这张卡。")).toBeTruthy();
    expect(f.calls.filter((c) => c.endsWith(".jsonl"))).toEqual([]);
  });

  it("an unknown domain says so and links home, with no retry", async () => {
    await go("#/d/nowhere");
    const f = fakeFetch();
    render(<App loader={createLoader(SOURCE, { fetchImpl: f, delayMs: 1 })} />);
    expect(await screen.findByText("没有这个领域：nowhere")).toBeTruthy();
    expect(screen.getByRole("link", { name: "回到首页" }).getAttribute("href")).toBe("#/");
    expect(screen.queryByRole("button", { name: "重试" })).toBeNull();
    expect(f.calls.filter((c) => c.startsWith("d/"))).toEqual([]);
  });
});

describe("the outline", () => {
  const focused = () => (document.activeElement as HTMLElement).querySelector(".tt-pick")?.textContent;
  const key = (k: string) => fireEvent.keyDown(document.activeElement!, { key: k });

  it("is one tab stop, and arrows, Home and End move along it", async () => {
    await go("#/d/alpha");
    app();
    const grid = await screen.findByRole("treegrid");
    const stops = () => grid.querySelectorAll('[tabindex="0"]');
    expect(stops().length).toBe(1);
    expect(grid.querySelectorAll("button:not([tabindex='-1'])").length).toBe(0);
    (stops()[0] as HTMLElement).focus();
    expect(focused()).toContain("基础");
    key("ArrowDown");
    expect(focused()).toContain("难点");
    key("ArrowUp");
    expect(focused()).toContain("基础");
    key("End");
    expect(document.activeElement).toBe(grid.querySelectorAll(".tt-row:not(.tt-row--head)")[3]);
    key("Home");
    expect(focused()).toContain("基础");
    await waitFor(() => expect(stops().length).toBe(1));
  });

  it("right opens then steps in, left closes then steps out, Enter selects", async () => {
    await go("#/d/alpha");
    app();
    const grid = await screen.findByRole("treegrid");
    (grid.querySelector('[tabindex="0"]') as HTMLElement).focus();
    key("ArrowRight");
    await waitFor(() => expect(row(/^第一课/)).toBeTruthy());
    expect(document.activeElement!.getAttribute("aria-expanded")).toBe("true");
    key("ArrowRight");
    expect(focused()).toContain("第一课");
    key("ArrowLeft");
    expect(focused()).toContain("基础");
    key("ArrowRight");
    key("Enter");
    await waitFor(() => expect(location.hash).toBe("#/d/alpha/n/basics.one"));
  });

  it("an expander says which node it opens", async () => {
    await go("#/d/alpha");
    app();
    await screen.findByRole("treegrid");
    fireEvent.click(screen.getByRole("button", { name: "展开 基础" }));
    expect(await screen.findByRole("button", { name: "收起 基础" })).toBeTruthy();
  });
});

describe("getting around", () => {
  it("a skip link, first on the page, moves focus to the content", async () => {
    await go("#/d/alpha");
    app();
    await screen.findByRole("treegrid");
    const skip = screen.getByRole("link", { name: "跳到内容" });
    expect(document.querySelector("a, button, input, select, [tabindex]")).toBe(skip);
    fireEvent.click(skip);
    expect(location.hash).toBe("#/d/alpha");
    expect(document.activeElement).toBe(document.querySelector("main"));
  });

  it("on a narrow screen an open card comes before the map in the page itself", async () => {
    await go("#/d/alpha/c/alpha-one-3");
    app();
    await screen.findByText("3 / 4");
    const pane = document.querySelector(".pane")!;
    const main = document.querySelector("main")!;
    expect(pane.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await go("#/d/alpha/n/basics.one");
    await waitFor(() => expect(main.compareDocumentPosition(document.querySelector(".pane")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy());
    expect(document.querySelector("main")).toBe(main);
  });

  it("← → move between a node's cards, not while typing or with a modifier", async () => {
    await go("#/d/alpha/c/alpha-one-1");
    app();
    await screen.findByText("1 / 4");
    const press = async (target: Element | Window, init: object) => {
      fireEvent.keyDown(target, init);
      await new Promise((r) => setTimeout(r, 15));
    };
    await press(search(), { key: "ArrowRight" });
    await press(window, { key: "ArrowRight", metaKey: true });
    await press(window, { key: "ArrowRight", altKey: true });
    await press(window, { key: "ArrowLeft" });
    expect(location.hash).toBe("#/d/alpha/c/alpha-one-1");
    await press(window, { key: "ArrowRight" });
    await waitFor(() => expect(location.hash).toBe("#/d/alpha/c/alpha-one-2"));
    await screen.findByText("2 / 4");
    await press(window, { key: "ArrowLeft" });
    await waitFor(() => expect(location.hash).toBe("#/d/alpha/c/alpha-one-1"));
  });

  it("previous and next keep focus, also at the ends", async () => {
    await go("#/d/alpha/c/alpha-one-3");
    app();
    await screen.findByText("3 / 4");
    const next = screen.getByRole("button", { name: /下一张/ });
    next.focus();
    fireEvent.click(next);
    await go(location.hash);
    await screen.findByText("4 / 4");
    expect(next.getAttribute("aria-disabled")).toBe("true");
    expect((next as HTMLButtonElement).disabled).toBe(false);
    expect(document.activeElement).toBe(next);
    fireEvent.click(next);
    expect(location.hash).toBe("#/d/alpha/c/alpha-one-4");
  });
});
