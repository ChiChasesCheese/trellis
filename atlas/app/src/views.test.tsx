import { fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { Results } from "./components/Results";
import { PaneStrip } from "./components/ReadingPane";
import type { ResultList } from "./results";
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
    expect(document.querySelectorAll(".cat tbody:not(.cat-fold) tr").length).toBe(3); // one of them folded away
    // strips are drawn
    expect(document.querySelector(".cat .strip")).toBeTruthy();
  });

  it("the ready column's header explains it, and the whole row is one link", async () => {
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("link", { name: /甲 Alpha/ });
    const head = screen.getByRole("button", { name: /^可以开始/ });
    expect(head.getAttribute("title")).toMatch(/前置都稳了/);
    // one tab stop per row; the link is stretched over the row (CSS), so a click anywhere in it opens the domain
    for (const tr of document.querySelectorAll(".cat tbody:not(.cat-fold) tr")) {
      expect(tr.querySelectorAll("a, button, input, select").length).toBe(1);
      expect(tr.querySelector("a")!.getAttribute("href")).toMatch(/^#\/d\//);
    }
    expect(document.querySelector(".cat td.ready .num")).toBeTruthy();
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
    fireEvent.click(screen.getAllByRole("button", { name: /^展开 / })[0]!);
    fireEvent.click(await screen.findByRole("button", { name: /^第二课/ }));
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

  it("search replaces the tree with a results list: a count, then nodes, then cards, the match marked", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    const before = screen.getAllByRole("row").length;
    fireEvent.input(screen.getByLabelText("在当前领域里搜索节点和卡片"), { target: { value: "第一课" } });
    await waitFor(() => expect(document.querySelectorAll(".res-row").length).toBeGreaterThan(1));
    expect(screen.queryByRole("treegrid")).toBeNull(); // the stage is the list while there is a query
    const rows = [...document.querySelectorAll(".res-row")] as HTMLElement[];
    expect(document.querySelector(".res-count")!.textContent).toBe(`${rows.length} 处`);
    const kinds = rows.map((r) => (r.classList.contains("res-row--node") ? "n" : "c")).join("");
    expect(kinds).toMatch(/^n+c+$/); // nodes first
    expect(rows[0]!.querySelector("mark")!.textContent).toBe("第一课");
    expect(rows[0]!.querySelector(".strip")).toBeTruthy(); // a node row carries its strip and studied / cards
    expect(rows[0]!.textContent).toMatch(/\d+\/\d+/);
    expect(document.querySelector(".res-row--card .res-path")!.textContent).toContain("›"); // a card shows its leaf's path
    // the search did not open anything in the tree: clearing brings the same rows back
    fireEvent.input(screen.getByLabelText("在当前领域里搜索节点和卡片"), { target: { value: "" } });
    await screen.findByRole("treegrid");
    expect(screen.getAllByRole("row").length).toBe(before);
  });

  it("a node row selects the node and clears the query: the tree comes back with the choice selected", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    const box = screen.getByLabelText("在当前领域里搜索节点和卡片") as HTMLInputElement;
    fireEvent.input(box, { target: { value: "总是忘" } });
    const row = await waitFor(() => {
      const r = document.querySelector(".res-row--node") as HTMLElement;
      expect(r).toBeTruthy();
      return r;
    });
    fireEvent.click(row);
    await waitFor(() => expect(location.hash).toBe("#/d/alpha/n/hard.weak"));
    expect(box.value).toBe("");
    const sel = await screen.findByRole("row", { selected: true });
    expect(within(sel).getByText("总是忘")).toBeTruthy();
    expect(document.querySelector(".res")).toBeNull();
  });

  it("a card row opens the card and clears the query", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    const box = screen.getByLabelText("在当前领域里搜索节点和卡片") as HTMLInputElement;
    fireEvent.input(box, { target: { value: "第一课问题 3" } });
    const row = await waitFor(() => {
      const r = document.querySelector(".res-row--card") as HTMLElement;
      expect(r).toBeTruthy();
      return r;
    });
    expect(row.querySelector("mark")!.textContent).toBe("第一课问题 3");
    fireEvent.click(row);
    await waitFor(() => expect(location.hash).toBe("#/d/alpha/c/alpha-one-3"));
    expect(box.value).toBe("");
    await screen.findByText("3 / 4");
  });

  it("keyboard: down and up move, Enter opens the highlighted row, Esc clears", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    const box = screen.getByLabelText("在当前领域里搜索节点和卡片") as HTMLInputElement;
    fireEvent.input(box, { target: { value: "第一课" } });
    await waitFor(() => expect(document.querySelectorAll(".res-row").length).toBeGreaterThan(1));
    const on = () => [...document.querySelectorAll(".res-row")].findIndex((r) => r.classList.contains("res-row--on"));
    expect(on()).toBe(0);
    fireEvent.keyDown(box, { key: "ArrowDown" });
    await waitFor(() => expect(on()).toBe(1));
    fireEvent.keyDown(box, { key: "ArrowDown" });
    await waitFor(() => expect(on()).toBe(2));
    fireEvent.keyDown(box, { key: "ArrowUp" });
    await waitFor(() => expect(on()).toBe(1));
    const want = (document.querySelectorAll(".res-row")[1] as HTMLAnchorElement).getAttribute("href");
    fireEvent.keyDown(box, { key: "Enter" });
    await waitFor(() => expect(location.hash).toBe(want));
    expect(box.value).toBe("");
    // Esc clears a query without choosing anything
    fireEvent.input(box, { target: { value: "第一课" } });
    await waitFor(() => expect(document.querySelector(".res")).toBeTruthy());
    fireEvent.keyDown(box, { key: "Escape" });
    await waitFor(() => expect(document.querySelector(".res")).toBeNull());
    expect(box.value).toBe("");
  });

  it("a branch with no cards says so in a title", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    const zero = [...document.querySelectorAll(".tt-row .num")].find((c) => c.textContent === "0/0");
    expect(zero?.getAttribute("title")).toBe("这一支还没有卡");
  });

  it("each node row carries its strip (the phone shows it under the title)", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    const rows = [...document.querySelectorAll(".tt-row:not(.tt-row--head)")];
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect(r.querySelector(".tt-strip .strip")).toBeTruthy();
    expect((rows[0] as HTMLElement).style.getPropertyValue("--lv")).toBe("0");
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

describe("results list", () => {
  const rowsOf = (n: number): ResultList => ({
    total: n + 50,
    rows: Array.from({ length: n }, (_, i) => ({ kind: "card" as const, card: { schema: "trellis.card/1", id: `k${i}`, node: "x", type: "qa", step: null, label: `卡 ${i}`, q: "", a: "", tags: [] }, n: { id: "x", title: "叶" } as never, path: ["枝", "叶"] })),
  });
  it("says how many are not listed when the list is cut", () => {
    render(<Results domainId="alpha" query="卡" list={rowsOf(200)} waiting={false} onNode={() => undefined} onCard={() => undefined} onClear={() => undefined} />);
    expect(document.querySelector(".res-count")!.textContent).toBe("250 处");
    expect(document.querySelectorAll(".res-row").length).toBe(200);
    expect(screen.getByText("还有 50 处未列出")).toBeTruthy();
  });
  it("says the cards are still being read", () => {
    render(<Results domainId="alpha" query="卡" list={rowsOf(1)} waiting={true} onNode={() => undefined} onCard={() => undefined} onClear={() => undefined} />);
    expect(screen.getByText("正在读取卡片……")).toBeTruthy();
  });
});

describe("present", () => {
  it("walks the top branches with the arrow keys and leaves with Esc", async () => {
    go("#/present/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("dialog");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("甲 Alpha"); // the cover
    expect([...document.querySelectorAll(".pres-slide .kids li > span:first-child")].map((e) => e.textContent)).toEqual(["基础", "难点", "富文本"]);
    expect(document.querySelector(".pres-slide .figure")!.textContent).toBe("8/ 14 张学过");
    await new Promise((r) => setTimeout(r, 20)); // effects (the key listener) have run
    const h1 = () => screen.getByRole("heading", { level: 1 }).textContent;
    fireEvent.keyDown(window, { key: "ArrowRight" });
    await waitFor(() => expect(h1()).toBe("基础"));
    fireEvent.keyDown(window, { key: " " });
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
    for (const title of ["基础", "难点", "富文本"]) {
      fireEvent.keyDown(window, { key: "ArrowRight" });
      await waitFor(() => expect(h1()).toBe(title)); // 空缺 has no card
    } // 空缺 has no card
  });

  it("Space on a focused button presses that button, and does not also turn the page", async () => {
    go("#/present/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("dialog");
    await new Promise((r) => setTimeout(r, 20));
    // not prevented: the browser goes on to click the button
    expect(fireEvent.keyDown(screen.getByRole("button", { name: /退出/ }), { key: " " })).toBe(true);
    expect(fireEvent.keyDown(window, { key: " " })).toBe(false);
  });

  it("swipes", async () => {
    go("#/present/alpha");
    render(<App loader={fixtureLoader()} />);
    const dlg = await screen.findByRole("dialog");
    fireEvent.touchStart(dlg, { touches: [{ clientX: 300 }] });
    fireEvent.touchEnd(dlg, { changedTouches: [{ clientX: 100 }] });
    await waitFor(() => expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("基础"));
  });
});

describe("round 5", () => {
  const manyKids = (extra: number) => (d: any) => {
    const kid = d.nodes.find((n: any) => n.id === "basics.one");
    for (let i = 0; i < extra; i++) d.nodes.push({ ...kid, id: `basics.extra${i}`, title: `额外 ${i}`, order: 100 + i });
    return d;
  };

  it("a phone slide lists only what fits, then a faint count of the rest", async () => {
    media(true);
    go("#/present/alpha");
    render(<App loader={fixtureLoader({ "d/alpha.json": manyKids(66) })} />);
    await screen.findByRole("dialog");
    const kids = () => document.querySelectorAll(".pres-slide .kids li").length;
    // as below: the first press can come before the keys are bound
    await waitFor(() => {
      if (kids() !== 7) fireEvent.keyDown(window, { key: "ArrowRight" });
      expect(kids()).toBe(7);
    });
    expect(document.querySelector(".pres-slide .more")!.textContent).toBe("+62 个");
  });

  it("a slide lists 20 children, then a faint count of the rest", async () => {
    media(false); // a wide screen: the phone cap is tested above
    go("#/present/alpha");
    render(<App loader={fixtureLoader({ "d/alpha.json": manyKids(66) })} />); // 3 + 66 = 69 under 基础
    await screen.findByRole("dialog");
    const kids = () => document.querySelectorAll(".pres-slide .kids li").length;
    // the keys are bound after the first paint: on a busy machine the first press can come too early
    await waitFor(() => {
      if (kids() === 3) fireEvent.keyDown(window, { key: "ArrowRight" });
      expect(kids()).toBe(20);
    });
    expect(document.querySelector(".pres-slide .more")!.textContent).toBe("+49 个");
    media(true);
  });

  it("a slide with 20 children or fewer has no count row", async () => {
    go("#/present/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("dialog");
    expect(document.querySelector(".pres-slide .more")).toBeNull();
  });

  it("the path is a list: domain, the stops between, the node; no separator span of its own", async () => {
    go("#/d/alpha/n/basics.two");
    render(<App loader={fixtureLoader()} />);
    await waitFor(() => expect(document.querySelector(".pane .crumb")).toBeTruthy());
    const li = [...document.querySelectorAll(".pane .crumb ol > li")];
    expect(li.map((x) => x.className)).toEqual(["crumb-first", "crumb-mid", "crumb-last"]);
    expect(li.map((x) => x.textContent)).toEqual([li[0]!.textContent, "基础", "第二课"]);
    expect(document.querySelectorAll(".pane .crumb span").length).toBe(0);
    expect(document.querySelector(".pane .crumb-last a")!.getAttribute("aria-current")).toBe("location");
  });

  it("a card keeps the way back: 回到地图 goes to the card's node", async () => {
    go("#/d/alpha/c/alpha-one-3");
    render(<App loader={fixtureLoader()} />);
    const btn = await screen.findByRole("button", { name: /回到地图/ });
    fireEvent.click(btn);
    await waitFor(() => expect(location.hash).toBe("#/d/alpha/n/basics.one"));
  });

  it("the overview shows the owner's tagline when site.json has one, and nothing when it has none", async () => {
    const { unmount } = render(<App loader={fixtureLoader()} />);
    await screen.findByRole("link", { name: /甲 Alpha/ });
    expect(document.querySelector(".ov-tagline")).toBeNull();
    unmount();
    render(<App loader={fixtureLoader({ "site.json": (s: any) => ({ ...s, tagline: "  一句话。  " }) })} />);
    await screen.findByRole("link", { name: /甲 Alpha/ });
    expect(document.querySelector(".ov-tagline")!.textContent).toBe("一句话。");
  });

  it("a blank tagline draws no line", async () => {
    render(<App loader={fixtureLoader({ "site.json": (s: any) => ({ ...s, tagline: "   " }) })} />);
    await screen.findByRole("link", { name: /甲 Alpha/ });
    expect(document.querySelector(".ov-tagline")).toBeNull();
  });

  it("a domain's ready count rides under its title (the phone's column is gone)", async () => {
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("link", { name: /甲 Alpha/ });
    const idx = fixtureJson("index.json").domains as { id: string; ready_count?: number }[];
    const want = idx.filter((d) => (d.ready_count ?? 0) > 0).length;
    expect(want).toBeGreaterThan(0);
    const lines = [...document.querySelectorAll(".cat td.name .rdy-s")].map((e) => e.textContent);
    expect(lines.length).toBe(want);
    for (const l of lines) expect(l).toMatch(/^\d+ 可开始$/);
  });

  it("the pane's strip says its scale only when a tick stands for several cards", () => {
    const { unmount } = render(<PaneStrip studied={10} cards={100} />);
    expect(document.querySelector(".strip-row .scale")!.textContent).toBe("每格约 3 张");
    unmount();
    render(<PaneStrip studied={10} cards={20} />);
    expect(document.querySelector(".strip-row .scale")).toBeNull();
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

const openLeaf = async (name: RegExp = /^第一课/) => {
  fireEvent.click(screen.getAllByRole("button", { name: /^展开 / })[0]!);
  const row = (await screen.findByRole("button", { name })).closest('[role="row"]') as HTMLElement;
  fireEvent.click(within(row).getByRole("button", { name: /^展开 / }));
};

describe("cards in the tree", () => {
  it("reads no cards until a leaf is opened, then unfolds it into one row per card", async () => {
    go("#/d/alpha");
    const f = fakeFetch();
    render(<App loader={createLoader(SOURCE, { fetchImpl: f, delayMs: 1 })} />);
    await screen.findByRole("treegrid");
    expect(f.calls.some((c) => c.includes("cards"))).toBe(false);
    await openLeaf();
    for (const n of [1, 2, 3, 4]) expect(await screen.findByRole("button", { name: `第一课问题 ${n}，学过` })).toBeTruthy();
    // rows come from the find index; no branch file is read for them
    expect(f.calls.filter((c) => c.includes("cards"))).toEqual(["d/alpha/cards/find.json"]);
  });

  it("opening a card reads its branch file; the body then replaces the row's stub", async () => {
    go("#/d/alpha");
    const f = fakeFetch();
    render(<App loader={createLoader(SOURCE, { fetchImpl: f, delayMs: 1 })} />);
    await screen.findByRole("treegrid");
    await openLeaf();
    fireEvent.click(await screen.findByRole("button", { name: "第一课问题 1，学过" }));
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
    fireEvent.click(await screen.findByRole("button", { name: /^第一课$/ }));
    await screen.findByRole("button", { name: "第一课问题 1，学过" });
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
    await screen.findByRole("button", { name: "第一课问题 1，学过" });
    expect(f.calls.filter((c) => c.includes("cards"))).toEqual(["d/alpha/cards/basics.jsonl"]);
  });

  it("a branch opened by hand stays open when a node inside it is selected (and its unfolded leaf too)", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    await openLeaf(); // opens 基础 by hand, then 第一课
    await screen.findByRole("button", { name: "第一课问题 1，学过" });
    fireEvent.click(screen.getByRole("button", { name: /^第二课/ }));
    await waitFor(() => expect(location.hash).toBe("#/d/alpha/n/basics.two"));
    // 基础 is now also an ancestor of the selection: a flip of the default would have closed it
    expect(screen.getByRole("button", { name: "第一课问题 1，学过" })).toBeTruthy();
    // and the branch holding the selection can still be closed by hand
    const top = screen.getByRole("button", { name: /^基础/ }).closest('[role="row"]') as HTMLElement;
    fireEvent.click(within(top).getByRole("button", { name: /^收起 / }));
    await waitFor(() => expect(screen.queryByRole("button", { name: /^第二课/ })).toBeNull());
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
    fireEvent.click(await screen.findByRole("button", { name: "第一课问题 1，学过" }));
    expect(location.hash).toBe("#/d/alpha/c/alpha-one-1");
    await screen.findByText("1 / 4");
    const pane = document.querySelector(".pane--card") as HTMLElement;
    expect(within(pane).getAllByRole("link").map((a) => a.textContent)).toContain("第一课");
    expect(within(pane).getByRole("button", { name: /上一张/ }).getAttribute("aria-disabled")).toBe("true");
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
    await screen.findByRole("button", { name: "第一课问题 1，学过" });
    fireEvent.click(screen.getByRole("button", { name: "卡片" }));
    expect(screen.queryByRole("button", { name: "第一课问题 1，学过" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "卡片" }));
    expect(await screen.findByRole("button", { name: "第一课问题 1，学过" })).toBeTruthy();
  });

  it("search lists card titles from the find index, and says when nothing matches", async () => {
    go("#/d/alpha");
    render(<App loader={fixtureLoader()} />);
    await screen.findByRole("treegrid");
    const box = screen.getByLabelText("在当前领域里搜索节点和卡片");
    fireEvent.input(box, { target: { value: "问题 4" } });
    await waitFor(() => expect(document.querySelectorAll(".res-row--card").length).toBe(1));
    expect(document.querySelector(".res-row--card")!.textContent).toContain("第一课问题 4");
    fireEvent.input(box, { target: { value: "完全没有这个词" } });
    expect(await screen.findByText("没有找到“完全没有这个词”。")).toBeTruthy();
    expect(document.querySelector(".res-row")).toBeNull();
  });

  it("reads the find index the domain doc lists, not the whole domain", async () => {
    go("#/d/alpha");
    const f = fakeFetch();
    const calls: string[] = [];
    const spy = (async (u: RequestInfo | URL) => (calls.push(String(u).replace(BASE, "")), f(u))) as typeof fetch;
    render(<App loader={createLoader(SOURCE, { fetchImpl: spy, delayMs: 1 })} />);
    await screen.findByRole("treegrid");
    await openLeaf();
    await screen.findByRole("button", { name: "第一课问题 1，学过" });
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
    await waitFor(() => expect(document.title).toBe("甲 Alpha · My Atlas"));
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
