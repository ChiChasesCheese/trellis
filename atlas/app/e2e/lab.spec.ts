import { expect, test } from "./watch";

// The lab: map and card are two views of one place, and any part can be swapped under the reader.
// Fixture: domain alpha 甲 Alpha, leaf basics.one with four cards.
const LEAF = "alpha/basics.one";
const hash = (page: import("@playwright/test").Page) => page.evaluate(() => location.hash);
const directions = ["study", "drawing", "rehearsal", "base"]; // `table` draws with WebGL, which a CI machine may not have

for (const d of directions) {
  test(`${d}: map, card and back, by key and by the browser's buttons`, async ({ page }) => {
    await page.goto(`/lab.html?d=${d}#/map/${LEAF}`);
    await expect(page.locator(".stage--map")).toBeVisible();
    await expect(page).toHaveTitle(/甲 Alpha/);
    await page.keyboard.press("m");
    await expect.poll(() => hash(page)).toContain(`#/read/${LEAF}`);
    await expect(page.locator(".stage--card")).toContainText(d === "rehearsal" ? "4 个问题" : "第一课问题 1");
    await page.keyboard.press("m");
    await expect.poll(() => hash(page)).toContain(`#/map/${LEAF}`);
    await page.goBack();
    await expect.poll(() => hash(page)).toContain("#/read/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("swapping the reader keeps the place", async ({ page }) => {
  await page.goto(`/lab.html?d=study#/read/${LEAF}`);
  await expect(page.locator(".stage--card")).toContainText("第一课问题 1");
  await page.keyboard.press("x");
  await page.locator(".sheet").getByText("单页", { exact: true }).click();
  await expect(page).toHaveURL(/card=focus/);
  expect(await hash(page)).toContain(`#/read/${LEAF}`);
  await expect(page.locator(".stage--card")).toContainText("第一课问题 1");
});

test("a route goes from home to its last stop and home again", async ({ page }) => {
  await page.goto("/lab.html?d=study#/");
  await expect(page.locator(".desk-route li").first()).toBeVisible();
  await page.keyboard.press("s");
  await expect.poll(() => hash(page)).toContain("#/read/");
  const stops = await page.locator(".route li").count();
  expect(stops).toBeGreaterThan(0);
  for (let i = 0; i < stops; i++) {
    await expect(page.locator(".route li").nth(i).locator("[aria-current]")).toHaveCount(1);
    await page.locator(".route .btn").first().click();
  }
  await expect.poll(() => hash(page)).toBe("#/");
});

test("search finds a leaf and opens it; a wrong address says so", async ({ page }) => {
  await page.goto("/lab.html?d=study#/");
  await expect(page.locator(".desk-route li").first()).toBeVisible();
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("Alpha");
  await expect(page.getByRole("option").first()).toBeVisible();
  await page.keyboard.press("Enter");
  await expect.poll(() => hash(page)).toContain("alpha");
  await page.goto("/lab.html?d=study#/read/alpha/no.such.leaf");
  await expect(page.locator(".stage--card")).toContainText("这里没有卡片");
});

test("a panel opened from the search stays open, a choice in it leaves the keys alive, Back closes it", async ({ page }) => {
  await page.goto(`/lab.html?d=study#/read/${LEAF}`);
  await expect(page.locator(".stage--card")).toContainText("第一课问题 1");
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("换方向");
  await page.keyboard.press("Enter");
  await expect(page.locator(".sheet")).toBeVisible();
  await page.waitForTimeout(200); // the palette's own close event comes late
  await page.locator(".sheet").getByText("单页", { exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".sheet")).toHaveCount(0);
  await page.keyboard.press("m");
  await page.keyboard.press("x");
  await expect(page.locator(".sheet")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".sheet")).toHaveCount(0);
});

test("M on a branch reads its first leaf; a subject that fails can be asked for again", async ({ page, bad }) => {
  await page.goto("/lab.html?d=study#/map/alpha/basics");
  await expect(page.locator(".stage--map")).toBeVisible();
  await expect(page).toHaveTitle(/甲 Alpha/);
  await page.keyboard.press("m");
  await expect(page.locator(".stage--card")).toContainText("第一课问题 1");
  await page.route("**/d/gamma.json", (r) => r.fulfill({ status: 503, body: "" }));
  await page.goto("/lab.html?d=study#/map/gamma");
  const again = page.locator(".stage--map").getByRole("button", { name: "重试" });
  await expect(again).toBeVisible({ timeout: 15_000 });
  await page.unroute("**/d/gamma.json");
  await again.click();
  await expect(page).toHaveTitle(/Gamma/);
  bad.length = 0; // the failures above were meant
});

test("a phone reaches the parts, the language and home", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/lab.html?d=study#/read/${LEAF}`);
  await page.getByRole("button", { name: "更多" }).click();
  await page.locator(".sheet").getByRole("button", { name: "换方向、换模块" }).click();
  await expect(page.locator(".sheet .dir")).toHaveCount(5);
  await page.locator(".sheet > header button").click();
  await page.getByRole("button", { name: "更多" }).click();
  await page.locator(".sheet").getByRole("button", { name: "首页" }).click();
  await expect.poll(() => hash(page)).toBe("#/");
});

test("the page speaks the browser's language, content and all, until the reader chooses", async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ locale: "en-US", baseURL })).newPage();
  await page.goto(`/lab.html?d=study#/read/${LEAF}`);
  const card = page.locator(".stage--card");
  await expect(card).toContainText("Lesson one, question 1");
  await expect(card).toContainText("第一课问题 4"); // not translated yet: shown as it is
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("button", { name: "中文" }).click();
  await expect(card).toContainText("第一课问题 1");
  expect(await hash(page)).toContain(`#/read/${LEAF}`);
  await page.reload();
  await expect(card).toContainText("第一课问题 1");
  await page.goto(`/lab.html?d=study&lang=en#/read/${LEAF}`); // a link sent in English
  await expect(card).toContainText("Lesson one, question 1");
  await page.context().close();
});
