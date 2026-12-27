import { expect, test, type Page } from "@playwright/test";

// Moving around a domain in a real browser: focus, titles, the keyboard, the room an open card gets.

const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const bad: string[] = [];
  errors.set(page, bad);
  page.on("pageerror", (e) => bad.push(String(e)));
  page.on("console", (m) => m.type() === "error" && bad.push(m.text()));
});
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([]);
});

const focused = (page: Page) => page.evaluate(() => `${document.activeElement?.tagName} ${document.activeElement?.textContent?.trim()}`);

test("a route change titles the page and moves focus to the new heading, but not on first load", async ({ page }) => {
  await page.goto("/#/d/alpha/n/basics.one");
  await expect(page).toHaveTitle("第一课 · 甲 Alpha · Trellis 样例");
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  await page.evaluate(() => (location.hash = "#/d/alpha/n/basics.two"));
  await expect(page).toHaveTitle("第二课 · 甲 Alpha · Trellis 样例");
  await expect.poll(() => focused(page)).toBe("H2 第二课");
  await expect(page.locator(".announce")).toHaveText("第二课，学过 0 / 2");
});

test("a rail link keeps focus while the domain changes under it", async ({ page }) => {
  await page.goto("/#/d/alpha");
  const beta = page.locator(".rail a", { hasText: "乙" });
  await beta.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveTitle(/^乙/);
  await expect(beta).toBeFocused();
});

test("the skip link is the first stop and lands on the content", async ({ page }) => {
  await page.goto("/#/d/alpha");
  await expect(page.locator(".rail")).toBeVisible();
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "跳到内容" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await expect(page).toHaveURL(/#\/d\/alpha$/);
});

test("the outline works from the keyboard alone", async ({ page }) => {
  await page.goto("/#/d/alpha");
  await page.getByRole("button", { name: "目录" }).click();
  const grid = page.getByRole("treegrid");
  await grid.locator('[tabindex="0"]').focus();
  await page.keyboard.press("ArrowRight"); // 基础 opens
  await page.keyboard.press("ArrowRight"); // and steps in
  await expect(grid.locator(".tt-row:focus")).toContainText("第一课");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(grid.locator(".tt-row:focus")).toContainText("第一课问题 1");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/d\/alpha\/c\/alpha-one-1$/);
  await expect(page.locator(".pane h2")).toBeFocused();
  await page.keyboard.press("ArrowRight"); // from the card's heading: the next card
  await expect(page).toHaveURL(/alpha-one-2$/);
});

test("an open card gets a wider pane at 1440, and the text a capped measure", async ({ page }) => {
  await page.goto("/#/d/alpha/n/basics.one");
  const width = () => page.locator(".pane").evaluate((e) => e.getBoundingClientRect().width);
  await expect.poll(width).toBe(340);
  await page.goto("/#/d/alpha/c/alpha-one-1");
  await expect(page.locator(".pane--card .ix-q")).toBeVisible();
  await expect.poll(async () => Math.round(await width())).toBe(490); // 34vw
  expect(await page.locator(".pane--card .ix-q").evaluate((e) => getComputedStyle(e).maxWidth)).not.toBe("none");
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("390x844: an open card is first on the screen and in the page", async ({ page }) => {
    await page.goto("/#/d/alpha/c/alpha-one-1");
    await expect(page.locator(".pane--card .ix-q")).toBeVisible();
    await expect(page.locator(".rail")).toBeHidden();
    const order = await page.evaluate(() => {
      const seen = [...document.querySelectorAll<HTMLElement>(".app > *")].filter((e) => e.offsetParent !== null);
      return { dom: seen.map((e) => e.tagName), screen: [...seen].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map((e) => e.tagName) };
    });
    expect(order.dom).toEqual(["ASIDE", "MAIN"]);
    expect(order.screen).toEqual(order.dom);
  });
});

test("a map chunk that is gone after a redeploy offers a reload", async ({ page }) => {
  let gone = true;
  await page.route(/assets\/MindMap-.*\.js$/, (route) => (gone ? route.fulfill({ status: 404, body: "" }) : route.continue()));
  await page.goto("/#/d/alpha");
  const reload = page.getByRole("button", { name: "刷新页面" });
  await expect(reload).toBeVisible();
  gone = false;
  await reload.click();
  await expect(page.locator(".mm svg")).toBeVisible();
  errors.get(page)!.length = 0; // the 404 itself is logged by the browser
});

test("an unknown domain says so and links home", async ({ page }) => {
  await page.goto("/#/d/nowhere");
  await expect(page.getByRole("heading", { name: "没有这个领域：nowhere" })).toBeVisible();
  await page.getByRole("link", { name: "回到首页" }).click();
  await expect(page.locator(".cat")).toBeVisible();
});
