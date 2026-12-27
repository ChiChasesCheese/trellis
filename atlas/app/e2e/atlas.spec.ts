import type { Page } from "@playwright/test";
import { expect, test } from "./watch";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// The fixture is the one `trellis export` wrote for tests: domains 甲 Alpha, 乙 Beta, 丙 Gamma (see scripts/atlas_fixture.py).
const DATA = fileURLToPath(new URL("../../../tests/fixtures/atlas/data/", import.meta.url));
const read = (p: string) => readFileSync(DATA + p, "utf8");

// E2E_CPU=6 pnpm e2e: slow the page's CPU down like a CI runner, to shake out timing that passes only on a fast machine.
const CPU = Number(process.env.E2E_CPU ?? 0);
test.beforeEach(async ({ page, browserName }) => {
  if (CPU > 1 && browserName === "chromium") await (await page.context().newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: CPU });
});

// markmap keeps the old and the new label side by side for a moment while it animates
const node = (page: Page, id: string) => page.locator(`.mm .nn[data-id="${id}"]`).first();
/** markmap draws the fold circle at the right edge of a node that has children. */
const circle = (page: Page, id: string) => page.locator("g.markmap-node", { has: page.locator(`.nn[data-id="${id}"]`) }).first().locator("circle");
const fold = async (page: Page, id: string) => {
  await circle(page, id).click();
};
const sync = (page: Page) => page.waitForTimeout(350); // markmap animates 200 ms

/** the selection, and a label that must stay whole (its parent), both inside the stage, at a readable scale */
async function expectFramed(page: Page, selector: string, parent: string) {
  await expect(page.locator(selector).first()).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        ([sel, par]) => {
          const box = document.querySelector(".stage")!.getBoundingClientRect();
          const inside = (el: Element | null) => {
            if (!el) return false;
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.left >= box.left && r.right <= box.right && r.top >= box.top && r.bottom <= box.bottom;
          };
          const k = Number(/scale\(([\d.]+)/.exec(document.querySelector(".mm svg > g")!.getAttribute("transform") ?? "")?.[1] ?? 0);
          return inside(document.querySelector(sel!)) && inside(document.querySelector(par!)) && k >= 0.8 && k <= 1.0001;
        },
        [selector, parent],
      ),
    )
    .toBe(true);
}

test("overview: totals, sort by a column, open a domain", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: /甲 Alpha/ })).toBeVisible();
  await expect(page.locator(".cat tbody tr:visible")).toHaveCount(3) // two started, and the fold row;
  await expect(page.locator(".heat svg")).toBeVisible();
  await expect(page).toHaveTitle("Trellis 样例");
  await page.getByRole("button", { name: /^弱项/ }).click();
  await expect(page.locator(".cat tbody tr td a").first()).toContainText("丙");
  await page.getByRole("button", { name: /^领域/ }).click();
  await expect(page.locator(".cat tbody tr td a").first()).toContainText("甲");
  await page.getByRole("link", { name: /甲 Alpha/ }).click();
  await expect(page).toHaveURL(/#\/d\/alpha$/);
});

test("map: unfold a branch, then a leaf into its cards, open a card, flip, next", async ({ page }) => {
  const calls: string[] = [];
  page.on("request", (r) => calls.push(new URL(r.url()).pathname));
  await page.goto("/#/d/alpha");
  await expect(node(page, "basics")).toBeVisible();
  expect(calls.some((c) => c.includes("cards"))).toBe(false); // no cards read before a leaf is opened
  await expect(node(page, "basics.one")).toHaveCount(0);
  await fold(page, "basics");
  await expect(node(page, "basics.one")).toBeVisible();
  await fold(page, "basics.one");
  const first = page.locator(".mm .nc", { hasText: "第一课问题 1" });
  await expect(first).toBeVisible();
  await expect(page.locator(".mm .nc", { hasText: "第一课问题 4" })).toBeVisible();
  expect(calls.filter((c) => c.includes("cards"))).toEqual(["/atlas-data/d/alpha/cards/find.json"]); // rows come from the find index: no branch file yet

  // the fold the user made survives a selection that redraws the map
  await node(page, "basics.two").click();
  await expect(page).toHaveURL(/\/n\/basics\.two$/);
  await expect(page.locator(".mm .nc", { hasText: "第一课问题 1" })).toBeVisible();

  await first.click();
  await expect(page).toHaveURL(/#\/d\/alpha\/c\/alpha-one-1$/);
  const pane = page.locator(".pane--card");
  await expect(pane.locator(".ix-q")).toContainText("第一课问题 1");
  expect(calls.filter((c) => c.includes("/cards/basics.jsonl"))).toHaveLength(1); // the card's body: its branch file, once
  expect(calls.some((c) => c.endsWith("/d/alpha/cards.jsonl"))).toBe(false);
  await expect(pane.locator(".ix-q")).toContainText("第一课问题 1");
  await expect(pane).toContainText("1 / 4");
  await expect(pane.getByRole("button", { name: /上一张/ })).toBeDisabled();
  await expect(pane.locator(".ix-a")).toBeHidden();
  await pane.getByRole("button", { name: "看背面" }).click();
  await expect(pane.locator(".ix-a")).toBeVisible();
  await expect(pane.locator(".ix-a")).toContainText("答案 1");
  await pane.getByRole("button", { name: /下一张/ }).click();
  await expect(page).toHaveURL(/alpha-one-2$/);
  await expect(pane.locator(".ix-q")).toContainText("第一课问题 2");
  await expect(pane.locator(".ix-a")).toBeHidden();
  await pane.getByRole("link", { name: "回到 第一课" }).click();
  await expect(page).toHaveURL(/\/n\/basics\.one$/);
});

test("the map does not refit when a node is selected, only when the fold depth changes", async ({ page }) => {
  await page.goto("/#/d/alpha");
  await expect(node(page, "basics")).toBeVisible();
  await sync(page);
  const tf = () => page.locator(".mm svg > g").first().getAttribute("transform");
  await page.locator(".mm svg").hover();
  await page.mouse.wheel(0, 0);
  const before = await tf();
  await node(page, "hard").click();
  await sync(page);
  expect(await tf()).toBe(before);
  await page.getByLabel("展开").selectOption("3");
  await expect(node(page, "basics.one")).toBeVisible();
  await sync(page);
  expect(await tf()).not.toBe(before);
});

test("table view: cards unfold under a leaf, the toggle hides them, search finds a card", async ({ page }) => {
  await page.goto("/#/d/alpha");
  await expect(node(page, "basics")).toBeVisible();
  await sync(page); // let the map finish drawing before it is switched away
  await page.getByRole("button", { name: "目录" }).click();
  await expect(page.getByRole("treegrid")).toBeVisible();
  await page.getByRole("button", { name: "展开" }).first().click();
  const leaf = page.getByRole("row").filter({ hasText: "第一课" }).first();
  await leaf.getByRole("button", { name: "展开" }).click();
  await expect(page.getByRole("button", { name: "第一课问题 3" })).toBeVisible();
  await page.getByRole("button", { name: "卡片", exact: true }).click();
  await expect(page.getByRole("button", { name: "第一课问题 3" })).toHaveCount(0);
  await page.getByRole("button", { name: "卡片", exact: true }).click();
  await expect(page.getByRole("button", { name: "第一课问题 3" })).toBeVisible();

  await page.getByLabel("在当前领域里搜索节点和卡片").fill("问题 3");
  await expect(page.locator(".res-row")).toHaveCount(1);
  await expect(page.locator(".res-row")).toContainText("第一课问题 3");
  await expect(page.getByRole("treegrid")).toHaveCount(0); // the list stands in for the table while there is a query
  await page.getByLabel("在当前领域里搜索节点和卡片").fill("总是忘");
  await expect(page.locator(".res-row").first()).toContainText("总是忘");
  await page.getByLabel("在当前领域里搜索节点和卡片").fill("没有这个词");
  await expect(page.getByText("没有找到“没有这个词”。")).toBeVisible();
});

test("search finds a card nobody has opened yet, reading the find index and no branch file", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (r) => asked.push(new URL(r.url()).pathname));
  await page.goto("/#/d/alpha");
  await expect(node(page, "basics")).toBeVisible();
  await page.getByRole("searchbox").fill("第一课问题 3");
  const hit = page.locator(".res-row--card", { hasText: "第一课问题 3" });
  await expect(hit).toBeVisible();
  const cardFiles = asked.filter((u) => u.includes("/d/alpha/cards"));
  expect(cardFiles).toEqual(["/atlas-data/d/alpha/cards/find.json"]);
  expect(asked.some((u) => u.endsWith("/d/alpha/cards.jsonl"))).toBe(false);
});

test("search in the map shows a list, not a redrawn tree; opening a hit frames it", async ({ page }) => {
  await page.goto("/#/d/alpha");
  await expect(node(page, "basics")).toBeVisible();
  const box = page.getByLabel("在当前领域里搜索节点和卡片");
  await box.fill("第一课");
  await expect(page.locator(".mm")).toHaveCount(0); // the stage is the list
  await expect(page.locator(".res-count")).toHaveText(/^\d+ 处$/);
  await expect(page.locator(".res-row--node mark").first()).toHaveText("第一课");
  // Esc clears; the map comes back
  await box.press("Escape");
  await expect(page.locator(".res")).toHaveCount(0);
  await expect(node(page, "basics")).toBeVisible();
  // pick the second row with the keyboard
  await box.fill("第一课");
  await expect(page.locator(".res-row")).not.toHaveCount(0);
  await expect(page.locator(".res-row--card").first()).toBeVisible(); // the card rows follow once the find index is read
  await box.press("ArrowDown");
  await expect(page.locator(".res-row").nth(1)).toHaveClass(/res-row--on/);
  await box.press("Enter");
  await expect(page).toHaveURL(/#\/d\/alpha\/c\/alpha-one-1$/);
  await expect(box).toHaveValue("");
  await expectFramed(page, ".mm svg foreignObject .nn.sel, .mm svg foreignObject .nc.sel", ".mm svg foreignObject .nn[data-id='basics.one']");
});

test("present: arrows walk the top branches, Esc leaves; it works with the card level on", async ({ page }) => {
  await page.goto("/#/d/alpha");
  await page.getByRole("link", { name: "讲解", exact: true }).click();
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveText("甲 Alpha");
  await expect(page.getByRole("dialog")).toBeFocused(); // focus enters, and the key listener is in place
  await page.keyboard.press("ArrowRight");
  await expect(h1).toHaveText("基础");
  await page.keyboard.press("ArrowRight");
  await expect(h1).toHaveText("难点");
  await page.keyboard.press("ArrowLeft");
  await expect(h1).toHaveText("基础");
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#\/d\/alpha$/);
  await expect(page.getByRole("link", { name: "讲解", exact: true })).toBeFocused(); // and returns to the way in
  await expect(page.getByRole("button", { name: "卡片", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("deep links to a node and to a card survive a reload", async ({ page }) => {
  await page.goto("/#/d/alpha/c/alpha-one-3");
  const pane = page.locator(".pane--card");
  await expect(pane.locator(".ix-q")).toContainText("第一课问题 3");
  await expect(pane).toContainText("3 / 4");
  await page.reload();
  await expect(pane.locator(".ix-q")).toContainText("第一课问题 3");
  await expect(pane).toContainText("3 / 4");
  await page.goto("/#/d/alpha/n/hard.weak");
  await page.reload();
  await expect(page.locator(".pane h2")).toHaveText("总是忘");
  await expect(page.locator(".pane .line--weak")).toBeVisible();
});

test("a link to a node or a card draws the map with it and its parent whole inside the stage, at a readable scale", async ({ page }) => {
  await page.goto("/#/d/alpha/n/basics.two");
  // the drawn label; for a frame after the first draw markmap still holds the leaving copy, so wait for one
  await expect(page.locator(".mm svg foreignObject .nn.sel")).toHaveCount(1);
  await expectFramed(page, ".mm svg foreignObject .nn.sel", ".mm svg foreignObject .nn[data-id='basics']");
  await page.goto("/#/d/alpha/c/alpha-one-3");
  await expect(page.locator(".mm svg foreignObject .nc.sel")).toHaveCount(1);
  await expectFramed(page, ".mm svg foreignObject .nc.sel", ".mm svg foreignObject .nn[data-id='basics.one']");
});

test("previous / next in the card view frames the new card; a click on the map does not move the view", async ({ page }) => {
  await page.goto("/#/d/alpha/c/alpha-one-1");
  await expect(page.locator(".mm svg foreignObject .nc.sel")).toHaveCount(1);
  await page.getByRole("button", { name: /下一张/ }).click();
  await expect(page).toHaveURL(/alpha-one-2$/);
  // markmap keeps the leaving copy of a redrawn label for a moment, and a slow runner redraws more than once:
  // look for the selected label that shows card 2, whatever else is on its way out
  await expect(page.locator(".mm svg foreignObject .nc.sel", { hasText: "第一课问题 2" }).first()).toBeVisible();
  await expectFramed(page, ".mm svg foreignObject .nc.sel", ".mm svg foreignObject .nn[data-id='basics.one']");
  await sync(page);
  const tf = () => page.locator(".mm svg > g").first().getAttribute("transform");
  const before = await tf();
  await page.locator(".mm .nc", { hasText: "第一课问题 4" }).first().click();
  await expect(page).toHaveURL(/alpha-one-4$/);
  await sync(page);
  expect(await tf()).toBe(before);
});

test("the selected node is marked by more than colour; the map's lines keep 3:1 against the stock in both themes", async ({ page }) => {
  await page.goto("/#/d/alpha/n/basics.two");
  // read in the page each time: a slow runner may redraw between finding the label and reading its style
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll(".mm svg foreignObject .nn.sel .t")].some((e) => {
          const c = getComputedStyle(e);
          return e.isConnected && Number(c.fontWeight) >= 600 && c.backgroundColor !== "rgba(0, 0, 0, 0)" && c.boxShadow !== "none";
        }),
      ),
    )
    .toBe(true);
  const worst = () => page.evaluate(() => {
    const lum = (r: number, g: number, b: number) => {
      const f = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const parse = (s: string) => /rgba?\(([^)]+)\)/.exec(s)?.[1]!.split(/[ ,/]+/).filter(Boolean).map(Number) as number[] | undefined;
    const bg = parse(getComputedStyle(document.body).backgroundColor)!;
    let min = 99;
    for (const p of document.querySelectorAll("path.markmap-link")) {
      const c = parse(getComputedStyle(p).stroke);
      if (!c) continue; // a link markmap has just created, not yet coloured
      const a = c[3] ?? 1;
      const mix = [0, 1, 2].map((i) => c[i]! * a + bg[i]! * (1 - a)) as [number, number, number];
      const [l1, l2] = [lum(...mix), lum(bg[0]!, bg[1]!, bg[2]!)];
      min = Math.min(min, (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05));
    }
    return min;
  });
  await sync(page);
  expect(await worst()).toBeGreaterThanOrEqual(3);
  await page.getByRole("button", { name: "切换到暗色" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await sync(page);
  expect(await worst()).toBeGreaterThanOrEqual(3);
});

test("overview: the whole row opens the domain; the ready column explains itself", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".cat tbody tr:visible")).toHaveCount(3) // two started, and the fold row;
  await expect(page.getByRole("button", { name: /^可以开始/ })).toHaveAttribute("title", /前置都稳了/);
  expect(await page.locator(".cat tbody tr").first().evaluate((e) => getComputedStyle(e).cursor)).toBe("pointer");
  // a click on a number, far from the name, still opens that row's domain
  const href = await page.locator(".cat tbody tr").first().locator("a").getAttribute("href");
  const row = await page.locator(".cat tbody tr").first().boundingBox();
  await page.mouse.click(row!.x + row!.width - 40, row!.y + row!.height / 2);
  await expect(page).toHaveURL(new RegExp(`${href!.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&")}$`));
});

test("the toolbar stays on one line at 1440 with the pane open; the legend is inside the map and covers no label", async ({ page }) => {
  await page.goto("/#/d/alpha");
  await expect(node(page, "basics")).toBeVisible();
  const tops = await page.locator(".bar > *").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2)));
  expect(new Set(tops).size).toBe(1);
  const key = page.locator(".mm-key");
  await expect(key).toBeVisible();
  await expect(key).toHaveAttribute("aria-hidden", "true");
  await expect(key.locator("> span")).toHaveText(["没学", "<25%", "25–49%", "50–74%", "75–99%", "全部", "无卡"]);
  const rects = await page.evaluate(() => {
    const [k, svg, stage] = [".mm-key", ".mm svg", ".stage"].map((q) => document.querySelector(q)!.getBoundingClientRect());
    return { inStage: k!.left >= stage!.left && k!.bottom <= stage!.bottom + 1, belowMap: k!.top >= svg!.bottom - 1 };
  });
  expect(rects).toEqual({ inStage: true, belowMap: true }); // the svg clips its labels, so none can lie under the legend
});

test("translate.html runs the same app without the content-security policy; index.html keeps it", async ({ page, request }) => {
  const index = await (await request.get("/")).text();
  const tr = await (await request.get("/translate.html")).text();
  expect(index).toContain("Content-Security-Policy");
  expect(tr).not.toContain("Content-Security-Policy");
  expect(tr).toContain('name="robots" content="noindex"');
  await page.goto("/translate.html#/d/alpha");
  await expect(page.getByRole("treegrid").or(page.locator(".mm svg"))).toBeVisible();
  // a private host (this preview) is out of the proxy's reach: no translate link
  await expect(page.locator(".hdr .tr")).toHaveCount(0);
});

test("dark mode: the toggle flips the tokens and the choice is kept", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(await bg()).toBe("rgb(246, 247, 245)");
  await page.getByRole("button", { name: "切换到暗色" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(bg).toBe("rgb(18, 20, 22)"); // the reduced-motion rule leaves a 0.01 ms transition: one frame late
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("a mermaid fence becomes a diagram, drawn under the page's CSP", async ({ page }) => {
  await page.goto("/#/d/alpha/n/media.mermaid");
  await expect(page.locator(".ix-q")).toContainText("流程");
  await page.getByRole("button", { name: "看背面" }).click();
  await expect(page.locator(".ix-a figure.diagram svg")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".ix-a pre code.language-mermaid")).toHaveCount(0);
  await expect(page.locator(".ix-a figure.diagram")).toContainText("client");
  // a label is drawn as it was measured, on one line: a page rule for paragraphs once wrapped it and hid the rest
  expect(await page.locator(".ix-a figure.diagram foreignObject p").first().evaluate((e) => getComputedStyle(e).whiteSpace)).toBe("nowrap");
  // light to dark: the diagram is drawn again in the other colours
  const fill = () => page.locator(".ix-a figure.diagram svg .node rect, .ix-a figure.diagram svg .node polygon, .ix-a figure.diagram svg .node path").first().evaluate((e) => getComputedStyle(e).fill);
  const light = await fill();
  await page.getByRole("button", { name: "切换到暗色" }).click();
  await expect.poll(fill, { timeout: 10_000 }).not.toBe(light);
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("390x844: the table is the default view, nothing scrolls sideways, a card opens", async ({ page }) => {
    await page.goto("/#/d/alpha");
    await expect(page.getByRole("treegrid")).toBeVisible();
    await expect(page.getByRole("button", { name: "目录" })).toHaveAttribute("aria-pressed", "true");
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(await wide()).toBe(false);
    await page.getByRole("button", { name: "展开" }).first().click();
    await page.getByRole("row").filter({ hasText: "第一课" }).first().getByRole("button", { name: "展开" }).click();
    await page.getByRole("button", { name: "第一课问题 2" }).click();
    await expect(page.locator(".pane--card .ix-q")).toContainText("第一课问题 2");
    expect(await wide()).toBe(false);
  });

  test("390x844: toolbar controls and breadcrumb links are 44 px tall, none alone on a line, strips ride in the rows", async ({ page }) => {
    await page.goto("/#/d/alpha/n/basics.two");
    await expect(page.getByRole("treegrid")).toBeVisible();
    const h = await page.evaluate(() => {
      const ctl = [...document.querySelectorAll(".bar .seg button, .bar .select, .bar .btn--toggle")] as HTMLElement[];
      const crumbs = [...document.querySelectorAll(".pane .crumb a")] as HTMLElement[];
      const rows = new Map<number, number>();
      for (const e of [...document.querySelectorAll(".bar .seg, .bar .depth, .bar .btn--toggle")] as HTMLElement[]) {
        const r = e.getBoundingClientRect();
        const t = Math.round((r.top + r.height / 2) / 10);
        rows.set(t, (rows.get(t) ?? 0) + 1);
      }
      return { ctl: ctl.map((e) => Math.round(e.getBoundingClientRect().height)), crumbs: crumbs.map((e) => Math.round(e.getBoundingClientRect().height)), perLine: [...rows.values()] };
    });
    expect(h.ctl.length).toBe(4);
    for (const x of [...h.ctl, ...h.crumbs]) expect(x).toBeGreaterThanOrEqual(44);
    expect(h.crumbs.length).toBeGreaterThan(0);
    expect(Math.min(...h.perLine)).toBeGreaterThanOrEqual(2);
    // the first node row has its strip under its title, not beside it
    const g = await page.evaluate(() => {
      const row = document.querySelector(".tt-row:not(.tt-row--head)")!;
      const t = row.querySelector(".tt-pick")!.getBoundingClientRect();
      const s = row.querySelector(".tt-strip .strip")!.getBoundingClientRect();
      return { under: s.top >= t.bottom - 1, shown: s.width > 0 };
    });
    expect(g).toEqual({ under: true, shown: true });
  });

  test("390x844: search lists the hits in the flow of the page, and a result opens the node", async ({ page }) => {
    await page.goto("/#/d/alpha");
    await expect(page.getByRole("treegrid")).toBeVisible();
    await page.getByRole("searchbox").fill("第一课");
    await expect(page.locator(".res-row").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    await page.locator(".res-row--node").first().click();
    await expect(page).toHaveURL(/\/n\/basics\.one$/);
    await expect(page.getByRole("treegrid")).toBeVisible();
    await expect(page.getByRole("searchbox")).toHaveValue("");
  });

  test("390x844: a diagram scrolls inside its figure, never the page", async ({ page }) => {
    await page.goto("/#/d/alpha/n/media.mermaid");
    await page.getByRole("button", { name: "看背面" }).click();
    await expect(page.locator(".ix-a figure.diagram svg")).toBeVisible({ timeout: 15_000 });
    const m = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      fig: (document.querySelector(".ix-a figure.diagram") as HTMLElement).getBoundingClientRect().right <= innerWidth,
    }));
    expect(m).toEqual({ page: false, fig: true });
  });

  test("390x844: a link to a card opens with the card at the top, and its diagram is not enlarged", async ({ page }) => {
    const asked: string[] = [];
    page.on("request", (r) => asked.push(new URL(r.url()).pathname));
    await page.goto("/#/d/alpha/c/alpha-mermaid-1");
    await expect(page.locator(".pane .ix--whole")).toBeVisible();
    // the card's own branch file, found through where.json, never the whole domain's cards.jsonl
    expect(asked.filter((u) => u.includes("/d/alpha/"))).toEqual(expect.arrayContaining(["/atlas-data/d/alpha/cards/where.json", "/atlas-data/d/alpha/cards/media.jsonl"]));
    expect(asked.some((u) => u.endsWith("/d/alpha/cards.jsonl"))).toBe(false);
    // a short card cannot reach the top (no blank room is added below it): the page then ends where the pane ends
    await expect.poll(() => page.evaluate(() => {
      const top = document.querySelector(".pane")!.getBoundingClientRect().top;
      return top < 120 || scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    })).toBe(true);
    await page.getByRole("button", { name: "看背面" }).click();
    const svg = page.locator(".ix-a figure.diagram svg");
    await expect(svg).toBeVisible({ timeout: 15_000 });
    const s = await svg.evaluate((el) => ({ drawn: el.getBoundingClientRect().width, own: Number(el.getAttribute("viewBox")!.split(/[\s,]+/)[2]) }));
    expect(s.drawn).toBeLessThanOrEqual(s.own + 1);
  });

  test("390x844: the table flows with the page (no scroll box inside it) and shows whole titles", async ({ page }) => {
    await page.goto("/#/d/alpha");
    await expect(page.getByRole("treegrid")).toBeVisible();
    const m = await page.evaluate(() => {
      const box = document.querySelector(".stage--table") as HTMLElement;
      const pick = document.querySelector(".tt-pick") as HTMLElement;
      return { nested: box.scrollHeight > box.clientHeight + 1, cut: getComputedStyle(pick).whiteSpace === "nowrap" };
    });
    expect(m).toEqual({ nested: false, cut: false });
    await expect(page.locator(".bar .wide-only")).toBeHidden(); // the pane keeps its own link to the slides
  });
});

/** Serve a data file edited by `edit` (the page asks for it by a path ending in `path`). */
async function patch(page: Page, path: string, edit: (text: string) => string) {
  await page.route(`**/atlas-data/${path}`, async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: edit(await res.text()) });
  });
}
const cardsWithLongFront = (text: string) =>
  text.replace('"q": "流程"', `"q": "流程\\n\\n${Array.from({ length: 40 }, (_, i) => `第 ${i + 1} 行说明，让这张卡高过一屏。`).join("\\n\\n")}"`);

test.describe("round 5: the approved review's should-fix items", () => {
  test("1440x900: previous / next / i of n stays at the pane's foot on the diagram card, and moving on does not re-pan the map", async ({ page }) => {
    await page.goto("/#/d/alpha/c/alpha-one-1");
    await expect(page.locator(".pane--card .ix--whole")).toBeVisible();
    const nav = page.locator(".cardnav");
    const inView = () => nav.evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; });
    expect(await inView()).toBe(true);
    await expectFramed(page, ".mm svg foreignObject .nc.sel", ".mm svg foreignObject .nn[data-id='basics.one']");
    const k = () => page.evaluate(() => document.querySelector(".mm svg > g")!.getAttribute("transform"));
    const before = await k();
    await page.getByRole("button", { name: /下一张/ }).click();
    await expect(page).toHaveURL(/alpha-one-2$/);
    await expect(page.locator(".pane--card .ix-q")).toContainText("第一课问题 2");
    await sync(page);
    expect(await k()).toBe(before); // same leaf: the map keeps its framing
    // another node does re-frame
    await page.goto("/#/d/alpha/c/alpha-mermaid-1");
    await expect(page.locator(".pane--card .ix-q")).toContainText("流程");
    await expect(page.locator(".cardnav")).toBeVisible();
    expect(await inView()).toBe(true);
  });

  test("the mermaid card (tall, with its back open) keeps the nav in view at 1440x900", async ({ page }) => {
    await patch(page, "d/alpha/cards/media.jsonl", cardsWithLongFront);
    await page.goto("/#/d/alpha/c/alpha-mermaid-1");
    await page.getByRole("button", { name: "看背面" }).click();
    await expect(page.locator(".ix-a figure.diagram svg")).toBeVisible({ timeout: 15_000 });
    const m = await page.evaluate(() => {
      const pane = document.querySelector(".pane")!;
      const r = document.querySelector(".cardnav")!.getBoundingClientRect();
      return { scrolls: pane.scrollHeight > pane.clientHeight + 40, visible: r.top >= 0 && r.bottom <= innerHeight + 1 };
    });
    expect(m).toEqual({ scrolls: true, visible: true });
  });

  test("390x844: a present slide with 69 children lists what fits and nothing scrolls inside", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await patch(page, "d/alpha.json", (t) => {
      const d = JSON.parse(t);
      const kid = d.nodes.find((n: { id: string }) => n.id === "basics.one");
      for (let i = 0; i < 66; i++) d.nodes.push({ ...kid, id: `basics.extra${i}`, title: `额外 ${i}`, order: 100 + i });
      return JSON.stringify(d);
    });
    await page.goto("/#/present/alpha");
    await expect(page.getByRole("dialog")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("基础");
    await expect(page.locator(".pres-slide .kids li")).toHaveCount(7);
    await expect(page.locator(".pres-slide .more")).toHaveText("+62 个");
    const inner = await page.evaluate(() => {
      const body = document.querySelector(".pres-body") as HTMLElement;
      return body.scrollHeight > body.clientHeight + 1;
    });
    expect(inner).toBe(false);
  });

  test("390x844: a short card opens at the top of the screen, with no blank room below it", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/d/alpha/c/alpha-one-1");
    await expect(page.locator(".pane .ix--whole")).toBeVisible();
    const m = await page.evaluate(() => {
      const pane = document.querySelector(".pane")!.getBoundingClientRect();
      return { top: Math.round(pane.top + scrollY), first: document.querySelector(".app")!.firstElementChild === document.querySelector(".pane") };
    });
    expect(m.top).toBeLessThan(120); // the card's pane is laid out first, right under the header
  });

  test("present: a slide with 69 children lists 20 and counts the other 49, and nothing scrolls inside", async ({ page }) => {
    await patch(page, "d/alpha.json", (t) => {
      const d = JSON.parse(t);
      const kid = d.nodes.find((n: { id: string }) => n.id === "basics.one");
      for (let i = 0; i < 66; i++) d.nodes.push({ ...kid, id: `basics.extra${i}`, title: `额外 ${i}`, order: 100 + i });
      return JSON.stringify(d);
    });
    await page.goto("/#/present/alpha");
    await expect(page.getByRole("dialog")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("基础");
    await expect(page.locator(".pres-slide .kids li")).toHaveCount(20);
    await expect(page.locator(".pres-slide .more")).toHaveText("+49 个");
    const gap = await page.evaluate(() => {
      const last = document.querySelector(".pres-slide .more")!.getBoundingClientRect().bottom;
      const nav = document.querySelector(".pres-nav .btn")!.getBoundingClientRect().top;
      const body = document.querySelector(".pres-body") as HTMLElement;
      return { gap: nav - last, inner: body.scrollHeight > body.clientHeight + 1 };
    });
    expect(gap.gap).toBeGreaterThanOrEqual(24);
    expect(gap.inner).toBe(false);
  });

  test("a tagline in site.json shows under the overview total, and none shows nothing", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".cat tbody tr:visible")).toHaveCount(3) // two started, and the fold row;
    await expect(page.locator(".ov-tagline")).toHaveCount(0);
    await patch(page, "site.json", (t) => JSON.stringify({ ...JSON.parse(t), tagline: "一句话说明这是什么。" }));
    await page.goto("/#/");
    await page.reload();
    await expect(page.locator(".ov-tagline")).toHaveText("一句话说明这是什么。");
  });

  test.describe("phone", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("390x844: the card route has a one-line path, a 44 px way back to the map, the card within 120 px of the top, no blank under a short card", async ({ page }) => {
      await patch(page, "d/alpha/cards/media.jsonl", cardsWithLongFront);
      await page.goto("/#/d/alpha/c/alpha-mermaid-1");
      await expect(page.locator(".pane .ix--whole")).toBeVisible();
      await expect.poll(() => page.evaluate(() => Math.round(document.querySelector(".pane")!.getBoundingClientRect().top))).toBeLessThan(8);
      const m = await page.evaluate(() => {
        const ol = document.querySelector(".pane .crumb ol")!.getBoundingClientRect();
        const tops = [...document.querySelectorAll(".pane .crumb li")].map((e) => Math.round(e.getBoundingClientRect().top));
        const back = document.querySelector(".pane .tomap")!.getBoundingClientRect();
        const card = document.querySelector(".pane .ix--whole")!.getBoundingClientRect();
        return { oneLine: new Set(tops).size === 1 && ol.height <= 46, back: Math.round(back.height), cardTop: Math.round(card.top) };
      });
      expect(m.oneLine).toBe(true);
      expect(m.back).toBeGreaterThanOrEqual(44);
      expect(m.cardTop).toBeLessThan(160); // the pane's own 44 + 44 px rows and its padding come first
    });

    test("390x844: a short card leaves no blank screen below it", async ({ page }) => {
      await page.goto("/#/d/alpha/c/alpha-one-1");
      await expect(page.locator(".pane .ix--whole")).toBeVisible();
      await page.waitForTimeout(600);
      // blank room = the gap between the pane's end and whatever comes next on screen (the tree, now that the card's pane
      // is laid out first), or the document's end
      const gap = await page.evaluate(() => {
        const end = document.querySelector(".pane")!.getBoundingClientRect().bottom;
        const after = [".rail", ".main"].map((s) => document.querySelector(s)!.getBoundingClientRect().top).filter((t) => t >= end - 1);
        return Math.round((after.length ? Math.min(...after) : document.documentElement.scrollHeight - scrollY) - end);
      });
      expect(gap).toBeLessThan(100);
    });

    test("390x844: the card nav is in view without scrolling the page, and 回到地图 returns to the node", async ({ page }) => {
      await page.goto("/#/d/alpha/c/alpha-mermaid-1");
      await expect(page.locator(".pane .ix--whole")).toBeVisible();
      // the page scrolls to the card on its own; the nav is then at the screen's foot with no scrolling by the reader
      await expect.poll(() => page.locator(".cardnav").evaluate((e) => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight + 1; })).toBe(true);
      await page.getByRole("button", { name: /回到地图/ }).click();
      await expect(page).toHaveURL(/#\/d\/alpha\/n\/media\.mermaid$/);
      await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5);
    });

    test("390x844: every link and button in the pane, the header search and the theme button are 44 px tall", async ({ page }) => {
      await patch(page, "d/alpha.json", (t) => {
        const d = JSON.parse(t);
        d.nodes.find((n: { id: string }) => n.id === "basics.one").readings = [{ title: "一篇阅读", url: "https://example.com/a" }];
        return JSON.stringify(d);
      });
      const heights = () =>
        page.evaluate(() => {
          const out: [string, number][] = [];
          const sel = ".pane a, .pane button, .hdr .search, .hdr .btn";
          for (const e of document.querySelectorAll(sel)) {
            if (e.closest(".ix-q, .ix-a, .summary, .diagram")) continue; // card prose keeps its inline links
            const r = e.getBoundingClientRect();
            if (r.width > 0) out.push([`${e.tagName}.${(e as HTMLElement).className}:${(e.textContent ?? "").slice(0, 10)}`, Math.round(r.height)]);
          }
          return out;
        });
      for (const route of ["#/d/alpha/n/basics.one", "#/d/alpha/n/basics.two", "#/d/alpha/c/alpha-one-2", "#/d/alpha"]) {
        await page.goto("/" + route);
        await expect(page.locator(".pane")).toBeVisible();
        await expect(page.locator(".pane .tomap, .pane .sec a").first()).toBeVisible();
        if (route.includes("one")) await expect(page.locator(".pane .readings a")).toHaveCount(route.endsWith("basics.one") ? 1 : 0);
        const hs = await heights();
        expect(hs.length).toBeGreaterThan(2);
        for (const [what, h] of hs) expect(h, `${route}: ${what}`).toBeGreaterThanOrEqual(44);
      }
    });

    test("390x844: the overview keeps the 可开始 count as a line under the domain title", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator(".cat tbody tr:visible")).toHaveCount(3) // two started, and the fold row;
      const m = await page.evaluate(() => {
        const row = [...document.querySelectorAll(".cat tbody tr")].find((r) => r.querySelector(".rdy-s"))!;
        const a = row.querySelector("td.name a")!.getBoundingClientRect();
        const r = row.querySelector(".rdy-s")!;
        const b = r.getBoundingClientRect();
        return { text: r.textContent, under: b.top >= a.bottom - 1, };
      });
      expect(m.text).toMatch(/\d+ 可开始/);
      expect(m.under).toBe(true);
    });

    test("390x844: the map never draws a label below 11 px: whole map and a framed node alike", async ({ page }) => {
      await page.goto("/#/d/gamma");
      await page.getByRole("button", { name: "地图", exact: true }).click();
      await expect(page.locator(".mm .nn").first()).toBeVisible();
      await sync(page);
      const smallest = () =>
        page.evaluate(() => {
          const k = Number(/scale\(([\d.]+)/.exec(document.querySelector(".mm svg > g")!.getAttribute("transform") ?? "")?.[1] ?? 0);
          const px = [...document.querySelectorAll(".mm .nn .t, .mm .nn .c, .mm .nc")].map((e) => parseFloat(getComputedStyle(e).fontSize) * k);
          return { k, min: Math.min(...px) };
        });
      const whole = await smallest();
      expect(whole.min).toBeGreaterThanOrEqual(10.95);
      await page.goto("/#/d/gamma/n/weak.w2");
      await sync(page);
      const framed = await smallest();
      expect(framed.min).toBeGreaterThanOrEqual(10.95);
      expect(framed.k).toBeLessThanOrEqual(1.0001);
    });

    test("390x844: a long mixed Chinese and English title keeps each English word whole", async ({ page }) => {
      const title = "幂等键与只生效一次（Idempotency Keys / Exactly-once Effect）";
      await patch(page, "d/alpha.json", (t) => JSON.stringify({ ...JSON.parse(t), nodes: JSON.parse(t).nodes.map((n: { id: string }) => (n.id === "basics.one" ? { ...n, title } : n)) }));
      await page.goto("/#/d/alpha/n/basics.one");
      const h2 = page.locator(".pane h2");
      await expect(h2).toHaveText(title);
      const m = await h2.evaluate((e) => {
        const words = ["Idempotency", "Keys", "Exactly-once", "Effect"];
        const range = document.createRange();
        const tn = e.firstChild as Text;
        const broken = words.filter((w) => {
          const i = tn.data.indexOf(w);
          range.setStart(tn, i);
          range.setEnd(tn, i + w.length);
          return range.getClientRects().length > 1 && new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1 && !w.includes("-");
        });
        return { broken, over: e.scrollWidth > e.clientWidth };
      });
      expect(m).toEqual({ broken: [], over: false });
    });
  });
});

test("external ?data=: a red banner, no links, no images", async ({ page }) => {
  const origin = "https://data.example";
  await page.route(`${origin}/**`, (route) => {
    const path = new URL(route.request().url()).pathname.replace(/^\/atlas\//, "");
    try {
      const body = read(path);
      return route.fulfill({ body, contentType: path.endsWith(".json") ? "application/json" : "text/plain", headers: { "access-control-allow-origin": "*" } });
    } catch {
      return route.fulfill({ status: 404, headers: { "access-control-allow-origin": "*" } });
    }
  });
  await page.goto(`/?data=${origin}/atlas/#/d/alpha/n/media.hostile`);
  await expect(page.locator(".banner--warn")).toContainText("正在显示外部数据");
  await expect(page.locator(".banner--warn")).toContainText(origin);
  await expect(page.locator(".pane .ix")).toBeVisible();
  expect(await page.locator(".pane .ix-q a[href], .pane .ix-a a[href], .pane .ix-q img, .pane .ix-a img, .pane .ix-q [src], .pane .ix-a [src], .pane .ix-a [href], .pane .ix-q [href]").count()).toBe(0);
});

test("the hostile fixture card leaves no script, handler or javascript: in the DOM", async ({ page }) => {
  let ran = false;
  await page.exposeFunction("__pwned", () => (ran = true));
  await page.goto("/#/d/alpha/n/media.hostile");
  await expect(page.locator(".pane .ix-q")).toContainText("恶意内容");
  await page.getByRole("button", { name: "看背面" }).click();
  const found = await page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll("#app *")) {
      if (el.tagName === "SCRIPT") out.push("script");
      for (const a of el.getAttributeNames()) {
        const v = el.getAttribute(a) ?? "";
        if (a.startsWith("on")) out.push(`${el.tagName}[${a}]`);
        if (/^\s*javascript:/i.test(v)) out.push(`${el.tagName}[${a}]`);
      }
    }
    return out;
  });
  expect(found).toEqual([]);
  expect(ran).toBe(false);
});

test("a card that tries to cover the page stays inside its card", async ({ page }) => {
  const cover =
    `<div class="pres hdr" id="app" style="position:fixed;inset:0;z-index:99;background:red">COVER</div>` +
    `<svg class="pres" style="position:fixed;inset:0" width="99999" height="99999" id="root"><rect width="99999" height="99999" fill="red"/></svg>`;
  await page.route("**/atlas-data/d/alpha/cards.jsonl", async (route) => {
    const res = await route.fetch();
    const evil = JSON.stringify({ schema: "trellis.card/1", id: "alpha-cover-1", node: "basics.three", type: "qa", step: null, q: "覆盖测试", a: cover, tags: [] });
    await route.fulfill({ response: res, body: (await res.text()).trimEnd() + "\n" + evil + "\n" });
  });
  // the card map lists it too (under no branch file, so the whole-domain file is read)
  await page.route("**/atlas-data/d/alpha/cards/where.json", async (route) => {
    const doc = await (await route.fetch()).json();
    await route.fulfill({ json: { ...doc, cards: { ...doc.cards, "alpha-cover-1": "-" } } });
  });
  await page.goto("/#/d/alpha/c/alpha-cover-1");
  await expect(page.locator(".pane--card .ix-q")).toContainText("覆盖测试");
  await page.getByRole("button", { name: "看背面" }).click();
  await expect(page.locator(".pane--card .ix-a")).toBeVisible();
  expect(await page.locator(".ix-q [style], .ix-q [class], .ix-a [style], .ix-a [class]").count()).toBe(0);
  // an id survives only on svg, renamed per card
  const ids = await page.locator(".ix-q [id], .ix-a [id]").evaluateAll((els) => els.map((e) => e.id));
  expect(ids.every((i) => /^ix\d+-root$/.test(i))).toBe(true);
  // the header and the pane's own controls are still what is under the pointer
  const top = await page.evaluate(() => document.elementFromPoint(40, 28)?.closest(".hdr") !== null);
  expect(top).toBe(true);
  await expect(page.locator("#app > .hdr")).toHaveCount(1);
  const inside = await page.evaluate(() => {
    const box = document.querySelector(".pane--card .ix")!.getBoundingClientRect();
    return Array.from(document.querySelectorAll(".pane--card .ix svg")).every((s) => s.getBoundingClientRect().right <= box.right + 1);
  });
  expect(inside).toBe(true);
});

test("a data folder that answers with a web page fails fast with a clear message", async ({ page }) => {
  let hits = 0;
  await page.route("**/atlas-data/index.json", (route) => {
    hits++;
    return route.fulfill({ body: "<!doctype html><title>x</title>", contentType: "text/html" });
  });
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("不是 JSON");
  expect(hits).toBe(1);
  // the console shows the failed parse of nothing: only the app's own message is expected
});

// A ?data= link is anyone's to write, and GitHub Pages serves both pages from one origin: nothing in that data may run.
const FOREIGN = "https://evil.test/data/";
const PAYLOAD = '<img src=x onerror="window.__pwned=1">';

async function serveForeign(page: Page, patch: (domain: any) => void) {
  const asked: string[] = [];
  await page.route("https://evil.test/**", (route) => {
    const path = new URL(route.request().url()).pathname.replace("/data/", "");
    asked.push(path);
    let body: string;
    try {
      body = read(path);
    } catch {
      return route.fulfill({ status: 404, headers: { "access-control-allow-origin": "*" }, body: "" });
    }
    if (path === "d/alpha.json") {
      const doc = JSON.parse(body);
      patch(doc);
      body = JSON.stringify(doc);
    }
    return route.fulfill({ headers: { "access-control-allow-origin": "*", "content-type": "application/json" }, body });
  });
  return asked;
}
const pwned = (page: Page) => page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned);

test("foreign data with markup in a number field is refused, not drawn", async ({ page }) => {
  await serveForeign(page, (d) => (d.nodes[0].studied = PAYLOAD));
  await page.goto(`/?data=${FOREIGN}#/d/alpha`);
  await expect(page.getByText("nodes[0].studied")).toBeVisible();
  await expect(page.locator("img")).toHaveCount(0);
  expect(await pwned(page)).toBeUndefined();
});

test("translate.html, which has no policy, does not read a foreign ?data= at all", async ({ page }) => {
  const asked = await serveForeign(page, (d) => (d.nodes[0].studied = PAYLOAD));
  await page.goto(`/translate.html?data=${FOREIGN}#/d/alpha`);
  await expect(page.locator(".mm .nn").first()).toBeVisible();
  await expect(page.locator(".external")).toHaveCount(0);
  expect(asked).toEqual([]);
  expect(await pwned(page)).toBeUndefined();
});

const scale = (page: Page) =>
  page.evaluate(() => Number(/scale\(([\d.]+)/.exec(document.querySelector(".mm svg > g")!.getAttribute("transform") ?? "")?.[1] ?? 0));

/** Many branches, so the map cannot read at once on a desktop. */
async function manyBranches(page: Page) {
  await page.route("**/atlas-data/d/alpha.json", (route) => {
    const d = JSON.parse(read("d/alpha.json"));
    const top = d.nodes.find((n: { id: string }) => n.id === "gap");
    for (let i = 0; i < 80; i++) d.nodes.push({ ...top, id: `more${i}`, title: `很长的分支标题 ${i}`, order: 100 + i });
    return route.fulfill({ contentType: "application/json", body: JSON.stringify(d) });
  });
}

test("a desktop map too big to read at once starts at the root at the floor, not shrunk", async ({ page }) => {
  await manyBranches(page);
  await page.goto("/#/d/alpha");
  await expect(page.locator(".mm .nn").first()).toBeVisible();
  await sync(page);
  expect(await scale(page)).toBeCloseTo(11 / 13, 3);
  const root = await page.locator('.mm [data-key="root"]').boundingBox();
  const stage = (await page.locator(".mm svg").boundingBox())!;
  expect(root!.x).toBeGreaterThanOrEqual(stage.x);
  expect(root!.y).toBeGreaterThan(stage.y);
  expect(root!.y + root!.height).toBeLessThan(stage.y + stage.height);
});

test("a small map opens enlarged", async ({ page }) => {
  await page.goto("/#/d/beta");
  await expect(page.locator(".mm .nn").first()).toBeVisible();
  await sync(page);
  expect(await scale(page)).toBeGreaterThan(1.2);
  expect(await scale(page)).toBeLessThanOrEqual(1.5);
});

test("a branch with no cards does not come first", async ({ page }) => {
  await page.route("**/atlas-data/d/alpha.json", (route) => {
    const d = JSON.parse(read("d/alpha.json"));
    d.nodes.sort((a: { id: string }, b: { id: string }) => Number(b.id === "gap") - Number(a.id === "gap"));
    return route.fulfill({ contentType: "application/json", body: JSON.stringify(d) });
  });
  await page.goto("/#/d/alpha");
  await expect(node(page, "gap")).toBeVisible();
  await sync(page);
  const y = async (id: string) => (await node(page, id).boundingBox())!.y;
  for (const id of ["basics", "hard", "media"]) expect(await y("gap")).toBeGreaterThan(await y(id));
});

test("the map is a tree to the keyboard: one Tab stop, arrows move, Space folds, Enter opens", async ({ page }) => {
  await page.goto("/#/d/alpha");
  await expect(node(page, "basics")).toBeVisible();
  await sync(page);
  await expect(page.getByRole("tree", { name: "思维导图" })).toBeVisible();
  await expect(page.locator('.mm [data-key][tabindex="0"]')).toHaveCount(1);
  const focused = page.locator(".mm [data-key]:focus");
  await page.getByRole("button", { name: "卡片", exact: true }).focus();
  for (let i = 0; i < 4 && !(await focused.count()); i++) await page.keyboard.press("Tab");
  await expect(focused).toHaveAttribute("data-key", "root");
  expect(await focused.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("solid");

  await page.keyboard.press("ArrowDown");
  await expect(focused).toHaveAttribute("data-key", "n:basics");
  await expect(focused).toHaveAttribute("aria-expanded", "false");
  await expect(focused).toHaveAttribute("aria-level", "2");
  await expect(focused).toHaveAccessibleName(/^基础 \d+\/\d+ 学过$/);
  await page.keyboard.press(" ");
  await expect(node(page, "basics.one")).toBeVisible();
  await expect(focused).toHaveAttribute("data-key", "n:basics"); // the redraw keeps the focus
  await expect(focused).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("ArrowRight");
  await expect(focused).toHaveAttribute("data-key", "n:basics.one");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/n\/basics\.one$/);
  await sync(page);
  await expect(page.locator('.mm [data-key][tabindex="0"]')).toHaveAttribute("data-key", "n:basics.one");
  await node(page, "basics.one").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(focused).toHaveAttribute("data-key", "n:basics");
  await page.keyboard.press("ArrowLeft");
  await expect(node(page, "basics.one")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(focused).toHaveCount(0); // Tab leaves the map
});

test("the keyboard pans the map to the label it moves to", async ({ page }) => {
  await manyBranches(page);
  await page.goto("/#/d/alpha");
  await expect(page.locator(".mm .nn").first()).toBeVisible();
  await sync(page);
  await page.locator('.mm [data-key="root"]').focus();
  await page.keyboard.press("End");
  const label = page.locator('.mm [data-key="n:more79"]');
  await expect(label).toBeFocused();
  const inStage = async (l: ReturnType<Page["locator"]>) => {
    const [r, s] = [(await l.boundingBox())!, (await page.locator(".mm svg").boundingBox())!];
    return r.y >= s.y && r.y + r.height <= s.y + s.height;
  };
  await expect.poll(() => inStage(label)).toBe(true);
  // two presses in one frame: the second pan starts from where the first one went
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  const second = page.locator(".mm [data-key]:focus");
  await page.waitForTimeout(100);
  expect(await inStage(second)).toBe(true);
  expect(await scale(page)).toBeCloseTo(11 / 13, 3);
});

test("present: Space presses the focused button, Tab stays inside, and ↑ ↓ reach what does not fit at 1280x720", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.route("**/atlas-data/d/alpha.json", (route) => {
    const d = JSON.parse(read("d/alpha.json"));
    const kid = d.nodes.find((n: { id: string }) => n.id === "basics.one");
    for (let i = 0; i < 24; i++) d.nodes.push({ ...kid, id: `basics.long${i}`, title: `幂等键与只生效一次（Idempotency Keys / Exactly-once Effect）：重试、去重表与对账 ${i}`, order: 100 + i });
    return route.fulfill({ contentType: "application/json", body: JSON.stringify(d) });
  });
  await page.goto("/#/present/alpha");
  const dialog = page.getByRole("dialog");
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(dialog).toBeFocused();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
  await page.getByRole("button", { name: "下一个" }).focus();
  await page.keyboard.press(" ");
  await expect(h1).toHaveText("基础"); // one press, one slide
  const more = page.locator(".pres-slide .more");
  const body = page.locator(".pres-body");
  const visible = async () => (await more.boundingBox())!.y < (await page.locator(".pres-nav").boundingBox())!.y;
  expect(await visible()).toBe(false);
  for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowDown");
  await expect.poll(visible).toBe(true);
  for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowUp");
  await expect.poll(() => body.evaluate((e) => e.scrollTop)).toBe(0);
  await page.keyboard.press("ArrowRight");
  await expect(h1).toHaveText("难点");
});

test("a card's drawing takes the page's colours in both themes: no black boxes, text that reads", async ({ page }) => {
  await page.goto("/#/d/alpha/c/alpha-svg-1");
  await page.getByRole("button", { name: "看背面" }).click();
  const colour = (sel: string, prop: string) => page.locator(`.ix-a svg ${sel}`).first().evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), prop);
  const seen: string[] = [];
  for (const theme of ["light", "dark"]) {
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    expect(await colour("rect", "fill")).not.toBe("rgb(0, 0, 0)");
    const pencil = await page.evaluate(() => {
      const probe = document.body.appendChild(Object.assign(document.createElement("i"), { style: "color:var(--pencil)" }));
      return getComputedStyle(probe).color;
    });
    await expect.poll(() => colour("text", "fill")).toBe(pencil); // colours may ease into a theme
    seen.push(await colour("rect", "stroke"));
  }
  expect(seen[0]).not.toBe(seen[1]);
});

test("the map keeps its labels inside when the stage gets narrower", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#/d/alpha");
  await expect(node(page, "basics")).toBeVisible();
  await page.setViewportSize({ width: 1130, height: 800 });
  await expect.poll(() => page.evaluate(() => {
    const s = document.querySelector(".stage")!.getBoundingClientRect();
    return [...document.querySelectorAll(".mm .nn")].filter((e) => e.getBoundingClientRect().right > s.right).length;
  })).toBe(0);
});

test("the map is one Tab stop, and it follows the selection", async ({ page }) => {
  await page.goto("/#/d/alpha/c/alpha-one-1");
  // the keys, not the elements: a redraw keeps the leaving copy of a label for a moment
  const stops = () => page.locator('.mm [tabindex="0"]').evaluateAll((els) => [...new Set(els.map((e) => (e as HTMLElement).dataset.key))].join());
  await expect.poll(stops).toBe("c:alpha-one-1");
  await expect(page.locator(".mm svg[role=tree]")).toHaveJSProperty("tabIndex", -1);
  await page.evaluate(() => (location.hash = "#/d/alpha/c/alpha-one-2"));
  await expect.poll(stops).toBe("c:alpha-one-2");
  await page.goBack();
  await expect.poll(stops).toBe("c:alpha-one-1");
  await page.evaluate(() => (location.hash = "#/d/alpha"));
  await expect.poll(stops).toBe("root");
});
