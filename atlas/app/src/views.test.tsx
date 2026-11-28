import { fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { fixtureJson, fixtureLoader } from "./testkit";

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
    loader.source.external = true;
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
    expect(await screen.findByText("这里是弱项：卡学过，但没记住。")).toBeTruthy();
    await screen.findByText("总是忘 1");
  });

  it("shows the sealed reason and what it waits for", async () => {
    go("#/d/alpha/n/hard.sealed");
    render(<App loader={fixtureLoader()} />);
    expect(await screen.findByText(/被前置挡住：先补 总是忘/)).toBeTruthy();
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
    fireEvent.input(screen.getByLabelText("在当前领域里搜索节点"), { target: { value: "总是忘" } });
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

it("fixture is the one pytest checks", () => {
  expect(fixtureJson("index.json").schema).toBe("trellis.index/1");
  vi.fn();
});
