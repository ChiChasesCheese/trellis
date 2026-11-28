import { fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { createLoader } from "./loader";
import { BASE, SOURCE, fakeFetch, fixtureJson, fixtureLoader } from "./testkit";

// jsdom has no matchMedia: report a narrow screen so the tree table (the phone default) is the first view.
function media(narrow: boolean) {
  window.matchMedia = ((q: string) => ({
    matches: narrow && q.includes("max-width: 700px"),
    media: q,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof matchMedia;
}

const go = (h: string) => {
  location.hash = h;
};

beforeEach(() => {
  media(true);
  go("#/");
  try {
    localStorage.clear();
  } catch {
    /* ignore */
  }
});

describe("overview", () => {
  it("shows totals, the catalogue and the heatmap", async () => {
    render(<App loader={fixtureLoader()} />);
    const row = await screen.findByRole("link", { name: /甲 Alpha/ });
    expect(row).toBeTruthy();
    expect(screen.getByText(/个领域/)).toBeTruthy();
    expect(document.querySelector(".heat svg")).toBeTruthy();
    expect(document.querySelectorAll(".cat tbody tr").length).toBe(3);
    // strips are drawn
    expect(document.querySelector(".cat .strip")).toBeTruthy();
  });

  it("sorts by a header and by the site default", async () => {
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("link", { name: /甲 Alpha/ });
    const first = () => document.querySelector(".cat tbody tr td a")!.textContent;
    const before = first();
    fireEvent.click(screen.getByRole("button", { name: /^弱项/ }));
    expect(first()).toContain("丙");
    fireEvent.click(screen.getByRole("button", { name: /^领域/ }));
    expect(first()).toContain("甲");
    expect(before).toBeTruthy();
  });

  it("says there is no learning data when there is no snapshot", async () => {
    const loader = fixtureLoader({
      "index.json": (o: any) => ({ ...o, snapshot_date: null, domains: o.domains.map((d: any) => ({ ...d, studied: null, reach: null, level: null, hold: null, weak_count: null, ready_count: null, sealed_count: null })) }),
      "daily.json": (o: any) => ({ ...o, date: null, daily: {} }),
    });
    render(<App loader={loader} />);
    await screen.findByRole("link", { name: /甲 Alpha/ });
    expect(screen.getAllByText(/还没有学习数据/).length).toBeGreaterThan(0);
    expect(document.querySelector(".heat")).toBeNull();
  });

  it("shows an error with a retry that asks again", async () => {
    let fail = true;
    const real = fixtureLoader();
    const loader = { ...real, index: () => (fail ? Promise.reject(new Error("boom")) : real.index()) };
    render(<App loader={loader} />);
    expect(await screen.findByText(/数据没读到/)).toBeTruthy();
    fail = false;
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(await screen.findByRole("link", { name: /甲 Alpha/ })).toBeTruthy();
  });

  it("refuses an unknown schema major with a message", async () => {
    const loader = fixtureLoader({ "index.json": (o: any) => ({ ...o, schema: "trellis.index/2" }) });
    render(<App loader={loader} />);
    expect(await screen.findByText(/这个页面只读 trellis\.index\/1/)).toBeTruthy();
  });

  it("warns loudly when the data is external", async () => {
    const loader = fixtureLoader();
    render(<App loader={{ ...loader, source: { ...loader.source, external: true } }} />);
    expect(await screen.findByText(/正在显示外部数据/)).toBeTruthy();
  });
});

describe("domain", () => {
  it("renders the tree table, the rail and the next panel", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    const rows = screen.getAllByRole("row");
    // header + 4 top-level branches at depth 2
    expect(rows.length).toBe(1 + 4);
    expect(screen.getByRole("navigation", { name: "领域" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "接下来" })).toBeTruthy();
    expect(screen.getByText("先补")).toBeTruthy();
    expect(screen.getByText("可以开始")).toBeTruthy();
  });

  it("hides the next panel when site.show_next is false", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader({ "site.json": (o: any) => ({ ...o, show_next: false }) })} />);
    await screen.findByRole("treegrid");
    expect(screen.queryByRole("region", { name: "接下来" })).toBeNull();
  });

  it("expands a branch and selects a node; the pane shows its cards, flip reveals the back", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    fireEvent.click(screen.getAllByRole("button", { name: "展开" })[0]!);
    fireEvent.click(await screen.findByRole("button", { name: /第二课/ }));
    expect(location.hash).toBe("#/d/alpha/n/basics.two");
    await screen.findByText("第二课问题 1");
    const back = document.querySelector(".ix-a") as HTMLElement;
    expect(back.hidden).toBe(true);
    fireEvent.click(screen.getAllByRole("button", { name: "看背面" })[0]!);
    expect(back.hidden).toBe(false);
  });

  it("opens a deep link with the path unfolded and the node selected", async () => {
    go("#/d/alpha/n/hard.weak");
    render(<App loader={fixtureLoader()} />);
    const row = await screen.findByRole("row", { selected: true });
    expect(within(row).getByText("总是忘")).toBeTruthy();
    expect(await screen.findByText("这里是弱项：至少 3 张卡有了结论，记得住低于 55%。")).toBeTruthy();
    await screen.findByText("总是忘 1");
  });

  it("shows the sealed reason and what it waits for", async () => {
    go("#/d/alpha/n/hard.sealed");
    render(<App loader={fixtureLoader()} />);
    expect(await screen.findByText(/被前置挡住（前置记得住低于 45%）：先补 总是忘/)).toBeTruthy();
  });

  it("a node with no cards says so", async () => {
    go("#/d/alpha/n/gap.empty");
    render(<App loader={fixtureLoader()} />);
    expect(await screen.findByText("这个节点还没有卡。")).toBeTruthy();
  });

  it("sanitises hostile card html in the pane", async () => {
    go("#/d/alpha/n/media.hostile");
    render(<App loader={fixtureLoader()} />);
    await screen.findByText("恶意内容");
    expect(document.querySelector(".ix script, .ix [onerror], .ix [onload]")).toBeNull();
  });

  it("renders inline SVG in a card", async () => {
    go("#/d/alpha/n/hard.svg");
    render(<App loader={fixtureLoader()} />);
    await screen.findByText("看图");
    fireEvent.click(screen.getAllByRole("button", { name: "看背面" })[0]!);
    expect(document.querySelector(".ix-a svg")).toBeTruthy();
  });

  it("search unfolds the path to a hit", async () => {
    go("#/d/alpha");
    const { rerender } = render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    fireEvent.input(screen.getByLabelText("在当前领域里搜索节点和卡片"), { target: { value: "总是忘" } });
    expect((await screen.findAllByRole("button", { name: /总是忘/ })).length).toBeGreaterThan(0);
    expect(document.querySelector(".tt-row--hit")).toBeTruthy();
    rerender(<App loader={fixtureLoader()} />);
  });

  it("empty domain: no cards still draws the map's tree and says so", async () => {
    go("#/d/beta");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    expect(screen.queryByRole("region", { name: "接下来" })).toBeNull(); // next is null in the fixture
  });

  it("a domain with cards:0 shows the empty notice", async () => {
    go("#/d/beta");
    render(
      <App
        loader={fixtureLoader({ "d/beta.json": (o: any) => ({ ...o, cards: 0, nodes: o.nodes.map((n: any) => ({ ...n, cards: 0 })) }) })}
      />,
    );
    expect((await screen.findAllByText(/这个领域还没有卡片/)).length).toBeGreaterThan(0);
  });

  it("no snapshot: the domain still renders, with the notice", async () => {
    go("#/d/beta");
    render(<App loader={fixtureLoader({ "d/beta.json": (o: any) => ({ ...o, snapshot_date: null }), "index.json": (o: any) => ({ ...o, snapshot_date: null }) })} />);
    await screen.findByRole("treegrid");
    expect(screen.getAllByText(/还没有学习数据/).length).toBeGreaterThan(0);
  });

  it("a failed domain fetch shows an error and retries", async () => {
    go("#/d/alpha");
    let fail = true;
    const real = fixtureLoader();
    const loader = { ...real, domain: (id: string) => (fail ? Promise.reject(new Error("net")) : real.domain(id)) };
    render(<App loader={loader} />);
    expect(await screen.findByText(/数据没读到/)).toBeTruthy();
    fail = false;
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(await screen.findByRole("treegrid")).toBeTruthy();
  });

  it("on a wide screen the map view is the default and loads lazily", async () => {
    media(false);
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    const btn = await screen.findByRole("button", { name: "地图" });
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByRole("treegrid")).toBeNull();
  });
});

describe("present", () => {
  it("walks the top branches with the arrow keys and leaves with Esc", async () => {
    go("#/present/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("dialog");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("基础");
    await new Promise((r) => setTimeout(r, 20)); // effects (the key listener) have run
    const h1 = () => screen.getByRole("heading", { level: 1 }).textContent;
    fireEvent.keyDown(window, { key: "ArrowRight" });
    await waitFor(() => expect(h1()).toBe("难点"));
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    await waitFor(() => expect(h1()).toBe("基础"));
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(location.hash).toBe("#/d/alpha"));
  });

  it("skips a branch with no cards: there is nothing on that slide", async () => {
    go("#/present/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("dialog");
    await new Promise((r) => setTimeout(r, 20));
    const h1 = () => screen.getByRole("heading", { level: 1 }).textContent;
    fireEvent.keyDown(window, { key: "ArrowRight" });
    await waitFor(() => expect(h1()).toBe("难点"));
    fireEvent.keyDown(window, { key: "ArrowRight" });
    await waitFor(() => expect(h1()).toBe("富文本")); // 空缺 has no card
  });

  it("swipes", async () => {
    go("#/present/alpha");
    render(<App loader={fixtureLoader()} />);
    const dlg = await screen.findByRole("dialog");
    fireEvent.touchStart(dlg, { touches: [{ clientX: 300 }] });
    fireEvent.touchEnd(dlg, { changedTouches: [{ clientX: 100 }] });
    await waitFor(() => expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("难点"));
  });
});

describe("theme", () => {
  it("follows the system and the toggle overrides it", async () => {
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("link", { name: /甲 Alpha/ });
    expect(document.documentElement.dataset.theme).toBe("light");
    fireEvent.click(screen.getByRole("button", { name: /切换到暗色/ }));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});

const openLeaf = async (name: RegExp = /第一课/) => {
  fireEvent.click(screen.getAllByRole("button", { name: "展开" })[0]!);
  const row = (await screen.findByRole("button", { name })).closest('[role="row"]') as HTMLElement;
  fireEvent.click(within(row).getByRole("button", { name: "展开" }));
};

describe("cards in the tree", () => {
  it("reads no cards until a leaf is opened, then unfolds it into one row per card", async () => {
    go("#/d/alpha");
    const f = fakeFetch();
    render(<App loader={createLoader(SOURCE, { fetchImpl: f, delayMs: 1 })} />);
    await screen.findByRole("treegrid");
    expect(f.calls.some((c) => c.includes("cards"))).toBe(false);
    await openLeaf();
    for (const n of [1, 2, 3, 4]) expect(await screen.findByRole("button", { name: `第一课问题 ${n}` })).toBeTruthy();
    // rows come from the find index; no branch file is read for them
    expect(f.calls.filter((c) => c.includes("cards"))).toEqual(["d/alpha/cards/find.json"]);
  });

  it("opening a card reads its branch file; the body then replaces the row's stub", async () => {
    go("#/d/alpha");
    const f = fakeFetch();
    render(<App loader={createLoader(SOURCE, { fetchImpl: f, delayMs: 1 })} />);
    await screen.findByRole("treegrid");
    await openLeaf();
    fireEvent.click(await screen.findByRole("button", { name: "第一课问题 1" }));
    await screen.findByText("1 / 4");
    expect(document.querySelector(".pane--card .ix-q")!.textContent).toContain("第一课问题 1");
    expect(f.calls.filter((c) => c.includes("cards"))).toEqual(["d/alpha/cards/find.json", "d/alpha/cards/where.json", "d/alpha/cards/basics.jsonl"]);
  });

  it("selecting a node shows the loading line until its branch file is read, while the rows are already there", async () => {
    go("#/d/alpha");
    let release: () => void = () => undefined;
    const gate = new Promise<void>((r) => (release = r));
    const f = fakeFetch();
    const slow = (async (u: RequestInfo | URL) => (String(u).endsWith("basics.jsonl") ? (await gate, f(u)) : f(u))) as typeof fetch;
    render(<App loader={createLoader(SOURCE, { fetchImpl: slow, delayMs: 1 })} />);
    await screen.findByRole("treegrid");
    await openLeaf();
    fireEvent.click(await screen.findByRole("button", { name: /第一课$/ }));
    await screen.findByRole("button", { name: "第一课问题 1" });
    expect(document.querySelector(".pane .ix")).toBeNull();
    await waitFor(() => expect(document.querySelector(".pane p.loading"), document.querySelector(".pane")?.outerHTML).toBeTruthy());
    release();
    await waitFor(() => expect(document.querySelector(".pane .ix")).toBeTruthy());
  });

  it("an export without card_find still reads the branch file for its rows", async () => {
    go("#/d/alpha");
    const f = fakeFetch({ "d/alpha.json": (o: any) => ({ ...o, card_find: null }) });
    render(<App loader={createLoader(SOURCE, { fetchImpl: f, delayMs: 1 })} />);
    await screen.findByRole("treegrid");
    await openLeaf();
    await screen.findByRole("button", { name: "第一课问题 1" });
    expect(f.calls.filter((c) => c.includes("cards"))).toEqual(["d/alpha/cards/basics.jsonl"]);
  });

  it("a branch opened by hand stays open when a node inside it is selected (and its unfolded leaf too)", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    await openLeaf(); // opens 基础 by hand, then 第一课
    await screen.findByRole("button", { name: "第一课问题 1" });
    fireEvent.click(screen.getByRole("button", { name: /第二课/ }));
    await waitFor(() => expect(location.hash).toBe("#/d/alpha/n/basics.two"));
    // 基础 is now also an ancestor of the selection: a flip of the default would have closed it
    expect(screen.getByRole("button", { name: "第一课问题 1" })).toBeTruthy();
    // and the branch holding the selection can still be closed by hand
    const top = screen.getByRole("button", { name: /^基础/ }).closest('[role="row"]') as HTMLElement;
    fireEvent.click(within(top).getByRole("button", { name: "收起" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: /第二课/ })).toBeNull());
  });

  it("a link to a node that is not on the map says so instead of failing silently", async () => {
    go("#/d/alpha/n/basics.renamed");
    render(<App loader={fixtureLoader()} />);
    expect(await screen.findByText(/链接里的节点 basics\.renamed 不在这张图里/)).toBeTruthy();
  });

  it("a branch whose cards all sit on its children shows no card section (and no endless loading line)", async () => {
    go("#/d/alpha/n/basics");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    const pane = await waitFor(() => document.querySelector(".pane") as HTMLElement);
    await waitFor(() => expect(pane.textContent).toContain("基础"));
    expect(pane.textContent).not.toContain("正在读取");
    expect(pane.textContent).not.toContain("卡片正在");
  });

  it("opens one card whole: path, front, flip, previous and next inside the leaf, back to the leaf", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    await openLeaf();
    fireEvent.click(await screen.findByRole("button", { name: "第一课问题 1" }));
    expect(location.hash).toBe("#/d/alpha/c/alpha-one-1");
    await screen.findByText("1 / 4");
    const pane = document.querySelector(".pane--card") as HTMLElement;
    expect(within(pane).getAllByRole("link").map((a) => a.textContent)).toContain("第一课");
    expect((within(pane).getByRole("button", { name: /上一张/ }) as HTMLButtonElement).disabled).toBe(true);
    const back = pane.querySelector(".ix-a") as HTMLElement;
    expect(back.hidden).toBe(true);
    fireEvent.click(within(pane).getByRole("button", { name: "看背面" }));
    expect(back.hidden).toBe(false);
    fireEvent.click(within(pane).getByRole("button", { name: /下一张/ }));
    expect(location.hash).toBe("#/d/alpha/c/alpha-one-2");
    await screen.findByText("2 / 4");
    expect((document.querySelector(".pane--card .ix-a") as HTMLElement).hidden).toBe(true); // a new card starts on its front
    expect(within(document.querySelector(".pane--card") as HTMLElement).getByRole("link", { name: "回到 第一课" }).getAttribute("href")).toBe("#/d/alpha/n/basics.one");
  });

  it("a deep link to a card loads it, unfolds its leaf and selects the row", async () => {
    go("#/d/alpha/c/alpha-one-3");
    render(<App loader={fixtureLoader()} />);
    await screen.findByText("3 / 4");
    const row = await screen.findByRole("row", { selected: true });
    expect(within(row).getByText("第一课问题 3")).toBeTruthy();
  });

  it("an unknown card id says so", async () => {
    go("#/d/alpha/c/nope");
    render(<App loader={fixtureLoader()} />);
    expect(await screen.findByText("没有找到这张卡。")).toBeTruthy();
  });

  it("the card toggle hides the card level", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    await openLeaf();
    await screen.findByRole("button", { name: "第一课问题 1" });
    fireEvent.click(screen.getByRole("button", { name: "卡片" }));
    expect(screen.queryByRole("button", { name: "第一课问题 1" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "卡片" }));
    expect(await screen.findByRole("button", { name: "第一课问题 1" })).toBeTruthy();
  });

  it("search matches card titles once the cards are loaded, and says when nothing matches", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    await openLeaf();
    await screen.findByRole("button", { name: "第一课问题 4" });
    const box = screen.getByLabelText("在当前领域里搜索节点和卡片");
    fireEvent.input(box, { target: { value: "问题 4" } });
    await waitFor(() => expect(document.querySelectorAll(".tt-row--hit").length).toBe(1));
    expect(document.querySelector(".tt-row--hit")!.textContent).toContain("第一课问题 4");
    fireEvent.input(box, { target: { value: "完全没有这个词" } });
    expect(await screen.findByText("没有找到“完全没有这个词”。")).toBeTruthy();
  });

  it("reads the find index the domain doc lists, not the whole domain", async () => {
    go("#/d/alpha");
    const f = fakeFetch();
    const calls: string[] = [];
    const spy = (async (u: RequestInfo | URL) => (calls.push(String(u).replace(BASE, "")), f(u))) as typeof fetch;
    render(<App loader={createLoader(SOURCE, { fetchImpl: spy, delayMs: 1 })} />);
    await screen.findByRole("treegrid");
    await openLeaf();
    await screen.findByRole("button", { name: "第一课问题 1" });
    expect(calls.filter((c) => c.includes("cards"))).toEqual(["d/alpha/cards/find.json"]);
  });

  it("a reading with a javascript: url is text, not a link", async () => {
    go("#/d/alpha/n/basics.one");
    const loader = fixtureLoader({
      "d/alpha.json": (o: any) => ({ ...o, nodes: o.nodes.map((n: any) => (n.id === "basics.one" ? { ...n, readings: [{ title: "坏链接", url: "javascript:alert(1)" }, { title: "好链接", url: "https://ok.example/a" }] } : n)) }),
    });
    render(<App loader={loader} />);
    await screen.findByText("坏链接");
    expect(screen.queryByRole("link", { name: "坏链接" })).toBeNull();
    expect(screen.getByRole("link", { name: "好链接" }).getAttribute("href")).toBe("https://ok.example/a");
  });
});

describe("site settings and language", () => {
  it("maps site.sort 'skeleton' to the export order", async () => {
    render(<App loader={fixtureLoader({ "site.json": (o: any) => ({ ...o, sort: "skeleton" }) })} />);
    await screen.findByRole("link", { name: /甲 Alpha/ });
    expect(document.querySelector(".cat tbody tr td a")!.textContent).toContain("甲");
    expect(document.querySelector('th[aria-sort] button')!.textContent).toMatch(/领域/);
  });

  it("adds an expand_depth the select does not offer", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader({ "site.json": (o: any) => ({ ...o, expand_depth: 5 }) })} />);
    await screen.findByRole("treegrid");
    const opts = [...document.querySelectorAll(".depth option")].map((o) => (o as HTMLOptionElement).value);
    expect(opts).toEqual(["2", "3", "4", "5", "99"]);
    expect((document.querySelector(".depth select") as HTMLSelectElement).value).toBe("5");
  });

  it("speaks English when site.lang is en, with the page title from site.title", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader({ "site.json": (o: any) => ({ ...o, lang: "en", title: "My Atlas" }) })} />);
    await screen.findByRole("treegrid");
    expect(screen.getByLabelText("Search nodes and cards in this domain")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cards" })).toBeTruthy();
    expect(screen.getByText("My Atlas")).toBeTruthy();
    expect(document.title).toBe("My Atlas");
    expect(screen.queryByText("地图")).toBeNull();
  });

  it("the explanation numbers come from site.thresholds", async () => {
    go("#/d/alpha/n/hard.weak");
    render(<App loader={fixtureLoader({ "site.json": (o: any) => ({ ...o, thresholds: { mature_days: 21, weak_below: 0.6, seals_at: 0.45, min_seen: 5 } }) })} />);
    expect(await screen.findByText("这里是弱项：至少 5 张卡有了结论，记得住低于 60%。")).toBeTruthy();
  });

  it("a site.json that is a web page stops with a clear message", async () => {
    const f = (async (u: RequestInfo | URL) => (String(u).endsWith("site.json") ? new Response("<!doctype html>", { status: 200 }) : fakeFetch()(u))) as typeof fetch;
    render(<App loader={createLoader(SOURCE, { fetchImpl: f, delayMs: 1 })} />);
    expect(await screen.findByText(/返回的不是 JSON/)).toBeTruthy();
  });
});

it("fixture is the one pytest checks", () => {
  expect(fixtureJson("index.json").schema).toBe("trellis.index/1");
  vi.fn();
});
