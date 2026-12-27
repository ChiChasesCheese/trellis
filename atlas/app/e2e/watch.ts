import { expect, test as base } from "@playwright/test";

/** `test` for every spec: a page that logs a console error or throws is a failed page (a CSP violation shows up here too). */
export const test = base.extend<{ bad: string[] }>({
  bad: [
    async ({ page }, use) => {
      const bad: string[] = [];
      page.on("pageerror", (e) => bad.push(String(e)));
      page.on("console", (m) => m.type() === "error" && bad.push(m.text()));
      await use(bad);
      // WebKit reports a request that a reload cut short as a console error; nothing is wrong with the page
      expect(bad.filter((m) => !/due to access control checks|cancelled/i.test(m))).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };
