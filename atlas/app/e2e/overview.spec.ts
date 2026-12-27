import { expect, test, type Page } from "@playwright/test";

// The first page on the production build: its CSP must allow the pre-paint theme script, and nothing may flash.
let errors: string[] = [];
test.beforeEach(({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
});
test.afterEach(() => expect(errors).toEqual([]));

const withSite = (page: Page, extra: object) =>
  page.route("**/atlas-data/site.json", async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, json: { ...(await res.json()), ...extra } });
  });

test("a chosen theme is on <html> before the app's script runs", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("atlas-theme", "dark"));
  await page.route("**/assets/*.js", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  errors = errors.filter((e) => !e.includes("ERR_FAILED")); // the aborted bundle
});

test("the description and Open Graph tags are in the static page", async ({ request }) => {
  const html = await (await request.get("/")).text();
  for (const tag of ['name="description"', 'property="og:title"', 'property="og:description"', 'property="og:type"']) expect(html).toContain(tag);
});

test("a javascript: link in site.json is never drawn", async ({ page }) => {
  await withSite(page, {
    author: { name: "mallory", url: "javascript:alert(1)" },
    about: { zh: "<img src=x onerror=alert(1)>" },
    links: [{ kind: "source", label: { zh: "源码" }, url: "javascript:alert(2)" }],
  });
  await page.goto("/");
  await expect(page.locator(".ov-about")).toHaveText("<img src=x onerror=alert(1)>");
  await expect(page.locator('a[href^="javascript"]')).toHaveCount(0);
  await expect(page.locator(".ov-about img")).toHaveCount(0);
});

test("header: link buttons centre their text and the controls sit at the right at every width", async ({ page }) => {
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ["/#/", "/#/d/alpha"]) {
      await page.goto(route);
      const src = page.locator(".hdr .src");
      await expect(src).toBeVisible();
      const m = await src.evaluate((a) => {
        const r = document.createRange();
        r.selectNodeContents(a);
        const t = r.getBoundingClientRect();
        const b = a.getBoundingClientRect();
        const last = document.querySelector(".hdr .tail")!.getBoundingClientRect();
        return { dx: Math.abs((t.left + t.right) / 2 - (b.left + b.right) / 2), dy: Math.abs((t.top + t.bottom) / 2 - (b.top + b.bottom) / 2), right: innerWidth - last.right, over: document.documentElement.scrollWidth - innerWidth };
      });
      expect(m.dx).toBeLessThan(1.5);
      expect(m.dy).toBeLessThan(2);
      expect(m.right).toBeLessThanOrEqual(16.5);
      expect(m.over).toBeLessThanOrEqual(0);
    }
  }
});
