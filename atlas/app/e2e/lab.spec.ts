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
