import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// The fixture is the one `trellis export` wrote for tests: domains 甲 Alpha, 乙 Beta, 丙 Gamma (see scripts/atlas_fixture.py).
const DATA = fileURLToPath(new URL("../../../tests/fixtures/atlas/data/", import.meta.url));
const read = (p: string) => readFileSync(DATA + p, "utf8");

// A page that logs a console error or throws is a failed page (a CSP violation shows up here too).
test.beforeEach(async ({ page }) => {
  const bad: string[] = [];
  page.on("pageerror", (e) => bad.push(String(e)));
  page.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  (page as unknown as { bad: string[] }).bad = bad;
});
test.afterEach(async ({ page }) => {
  expect((page as unknown as { bad: string[] }).bad).toEqual([]);
});

// markmap keeps the old and the new label side by side for a moment while it animates
const node = (page: Page, id: string) => page.locator(`.mm .nn[data-id="${id}"]`).first();
/** markmap draws the fold circle at the right edge of a node that has children. */
const circle = (page: Page, id: string) => page.locator("g.markmap-node", { has: page.locator(`.nn[data-id="${id}"]`) }).first().locator("circle");
const fold = async (page: Page, id: string) => {
  await circle(page, id).click();
};
const sync = (page: Page) => page.waitForTimeout(350); // markmap animates 200 ms

test("overview: totals, sort by a column, open a domain", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: /甲 Alpha/ })).toBeVisible();
  await expect(page.locator(".cat tbody tr")).toHaveCount(3);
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
  await expect(page.locator(".tt-row--hit")).toHaveCount(1);
  await expect(page.locator(".tt-row--hit")).toContainText("第一课问题 3");
  await page.getByLabel("在当前领域里搜索节点和卡片").fill("总是忘");
  await expect(page.locator(".tt-row--hit").first()).toContainText("总是忘");
  await page.getByLabel("在当前领域里搜索节点和卡片").fill("没有这个词");
  await expect(page.getByText("没有找到“没有这个词”。")).toBeVisible();
});

test("search finds a card nobody has opened yet, reading the find index and no branch file", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (r) => asked.push(new URL(r.url()).pathname));
  await page.goto("/#/d/alpha");
  await expect(node(page, "basics")).toBeVisible();
  await page.getByRole("searchbox").fill("第一课问题 3");
  const hit = page.locator(".mm .nc.hit", { hasText: "第一课问题 3" });
  await expect(hit).toBeVisible();
  const cardFiles = asked.filter((u) => u.includes("/d/alpha/cards"));
  expect(cardFiles).toEqual(["/atlas-data/d/alpha/cards/find.json"]);
  expect(asked.some((u) => u.endsWith("/d/alpha/cards.jsonl"))).toBe(false);
});

test("search in the map marks the hit", async ({ page }) => {
  await page.goto("/#/d/alpha");
  await expect(node(page, "basics")).toBeVisible();
  await page.getByLabel("在当前领域里搜索节点和卡片").fill("总是忘");
  await expect(page.locator(".mm .nn.hit").first()).toContainText("总是忘");
});

test("present: arrows walk the top branches, Esc leaves; it works with the card level on", async ({ page }) => {
  await page.goto("/#/d/alpha");
  await page.getByRole("link", { name: "讲解", exact: true }).click();
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveText("基础");
  // the key listener is added in an effect right after the first paint: press until it hears
  await expect(async () => {
    await page.keyboard.press("ArrowRight");
    await expect(h1).toHaveText("难点", { timeout: 500 });
  }).toPass();
  await page.keyboard.press("ArrowLeft");
  await expect(h1).toHaveText("基础");
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#\/d\/alpha$/);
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

test("a link to a node draws the map with that node inside the visible map, at a readable scale", async ({ page }) => {
  await page.goto("/#/d/alpha/n/basics.two");
  // the drawn label; for a frame after the first draw markmap still holds the leaving copy, so wait for one
  await expect(page.locator(".mm svg foreignObject .nn.sel")).toHaveCount(1);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const s = document.querySelector(".mm svg foreignObject .nn.sel")!.getBoundingClientRect();
        const box = document.querySelector(".stage")!.getBoundingClientRect();
        const k = Number(/scale\(([\d.]+)/.exec(document.querySelector(".mm svg > g")!.getAttribute("transform") ?? "")?.[1] ?? 0);
        return s.left >= box.left && s.right <= box.right && s.top >= box.top && s.bottom <= box.bottom && k >= 0.8;
      }),
    )
    .toBe(true);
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
    await expect.poll(() => page.evaluate(() => Math.round(document.querySelector(".pane")!.getBoundingClientRect().top))).toBeLessThan(8);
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
