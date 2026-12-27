import { expect, test } from "./watch";

// Whole journeys, in every engine and on a phone: what the reader can reach, where the focus lands, what the tab says.
// Fixture: domain alpha 甲 Alpha, leaf basics.one with four cards.
const title = /^(.+ · )?甲 Alpha · Trellis 样例$/;

test("from the first page to a card and back again with the browser's own buttons", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Trellis 样例");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await page.getByRole("link", { name: /甲 Alpha/ }).click();
  await expect(page).toHaveTitle(title);
  await page.goto("/#/d/alpha/n/basics.one");
  await expect(page).toHaveTitle(/^第一课 · /);
  const node = await page.title();
  await page.getByRole("link", { name: /打开|Open/ }).first().click();
  await expect(page).toHaveURL(/#\/d\/alpha\/c\//);
  await expect(page).not.toHaveTitle(node);
  await page.goBack();
  await expect(page).toHaveURL(/n\/basics\.one$/);
  await expect(page).toHaveTitle(node);
  await page.goForward();
  await expect(page).toHaveURL(/#\/d\/alpha\/c\//);
});

test("a route change puts the focus on a heading, and the first load leaves it alone", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".cat")).toBeVisible();
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("BODY");
  await page.getByRole("link", { name: /甲 Alpha/ }).click();
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName ?? "")).toMatch(/^H[1-3]$/);
});

test("a card whose file fails says so, and trying again reads it", async ({ page, bad }) => {
  await page.route(/cards\/.*\.jsonl|cards\.jsonl/, (r) => r.fulfill({ status: 503, body: "" }));
  await page.goto("/#/d/alpha/n/basics.one");
  const retry = page.getByRole("button", { name: "重试" }).first();
  await expect(retry).toBeVisible({ timeout: 15_000 });
  await page.unroute(/cards\/.*\.jsonl|cards\.jsonl/);
  await retry.click();
  await expect(page.getByRole("button", { name: "看背面" }).first()).toBeVisible();
  bad.length = 0; // the browser logs the 503s this test asks for
});

test("a link to a domain that is not there leads home", async ({ page }) => {
  await page.goto("/#/d/nope");
  await expect(page.getByRole("button", { name: "重试" })).toHaveCount(0);
  await page.getByRole("main").getByRole("link").first().click();
  await expect(page.locator(".cat")).toBeVisible();
});

test("the interface language is the reader's and is kept; the source is one click away on every page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^EN/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".hdr a.src")).toHaveAttribute("href", /^https:/);
  await page.goto("/#/d/alpha");
  await expect(page.locator(".hdr a.src")).toBeVisible();
});

test("storage refused: the page works and the choices last as long as the page", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get: () => { throw new DOMException("denied", "SecurityError"); } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: /^EN/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("nothing scrolls sideways at 320 px, the width of a page zoomed to 400%", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const url of ["/", "/#/d/alpha", "/#/d/alpha/n/basics.one", "/#/present/alpha"]) {
    await page.goto(url);
    await expect(page.locator("h1, h2").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(320);
  }
});

test("a domain that cannot be read says so in the tab and to a screen reader", async ({ page, bad }) => {
  await page.goto("/#/d/alpha");
  await expect(page).toHaveTitle(title);
  await page.route("**/d/beta.json", (r) => r.fulfill({ status: 503, body: "" }));
  await page.evaluate(() => (location.hash = "#/d/beta"));
  await expect(page.locator("main button")).toBeVisible({ timeout: 15_000 });
  await expect(page).not.toHaveTitle(/甲/);
  await expect(page.locator(".announce")).not.toContainText("甲");
  bad.length = 0; // the browser logs the 503s this test asks for
});

test("turning a tablet keeps an opened card open", async ({ page }) => {
  await page.setViewportSize({ width: 834, height: 1194 });
  await page.goto("/#/d/alpha/c/alpha-mermaid-1");
  await page.getByRole("button", { name: "看背面" }).click();
  await expect(page.getByRole("button", { name: "看背面" })).toHaveCount(0);
  await page.setViewportSize({ width: 1194, height: 834 });
  await page.waitForTimeout(200);
  await expect(page.getByRole("button", { name: "看背面" })).toHaveCount(0);
});

test("a card whose node is not in the tree is reported missing, not loading for ever", async ({ page }) => {
  await page.route(/alpha.*\.jsonl$/, async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: (await res.text()).replaceAll('"node": "media.mermaid"', '"node": "gone.node"').replaceAll('"node":"media.mermaid"', '"node":"gone.node"') });
  });
  await page.goto("/#/d/alpha/c/alpha-mermaid-1");
  await expect(page.locator(".pane [data-heading]")).toHaveText("没有找到这张卡。");
});

test("the slides give the reader back the node they left, and Back does not reopen them", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/#/d/beta");
  await expect(page).toHaveTitle(/乙/);
  await page.evaluate(() => (location.hash = "#/d/alpha/n/basics.one"));
  await expect(page).toHaveTitle(/^第一课/);
  await page.getByRole("link", { name: "讲解", exact: true }).click();
  await expect(page).toHaveTitle(/^讲解 · /);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/n\/basics\.one$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/d\/beta$/);
});

test("a link straight to the slides leaves to the map, and never out of the site", async ({ page }) => {
  await page.goto("/#/present/alpha");
  await expect(page.getByRole("dialog")).toBeFocused(); // it listens from here on
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#\/d\/alpha$/);
});

test("choosing a search result moves the focus to it", async ({ page }) => {
  await page.goto("/#/d/alpha");
  const box = page.locator(".hdr .search");
  await box.fill("第二课");
  await expect(page.locator(".res-list [role=option]").first()).toBeVisible();
  await box.press("Enter");
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe("H2");
});

test("trying again puts the focus on what it brought", async ({ page, bad }) => {
  await page.route("**/d/alpha.json", (r) => r.fulfill({ status: 503, body: "" }));
  await page.goto("/#/d/alpha/n/basics.one");
  const retry = page.getByRole("button", { name: "重试" });
  await expect(retry).toBeVisible({ timeout: 15_000 });
  await page.unroute("**/d/alpha.json");
  await retry.click();
  await expect(page.locator("[data-heading]")).toBeFocused();
  bad.length = 0; // the browser logs the 503s this test asks for
});

test("in the English interface the cards and nodes are still marked as Chinese", async ({ page }) => {
  await page.goto("/#/d/alpha/c/alpha-one-1");
  await page.getByRole("button", { name: /^EN/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  for (const sel of [".ix-q", ".crumb ol", ".bar h1"]) await expect(page.locator(sel).first()).toHaveAttribute("lang", "zh-CN");
});
