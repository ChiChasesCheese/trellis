import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./watch";

// axe sees missing names, roles, landmarks and contrast; focus, titles and announcements are in journeys.spec.ts.
const ROUTES: [string, string, string][] = [
  ["overview", "/", ".cat tbody tr"],
  ["map", "/#/d/alpha", ".mm .nn"],
  ["a node", "/#/d/alpha/n/basics.arrays", ".pane h2, .pane h1"],
  ["a card", "/#/d/alpha/c/alpha-arrays-index", ".pane"],
  ["presenting", "/#/present/alpha", "[role=dialog]"],
  ["an unknown domain", "/#/d/nope", "main"],
];

for (const theme of ["light", "dark"] as const)
  for (const [name, url, ready] of ROUTES)
    test(`axe finds nothing on ${name}, ${theme}`, async ({ page, bad }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(url);
      await expect(page.locator(ready).first()).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
      if (url.endsWith("nope")) bad.length = 0; // the browser logs the 404 this test asks for
    });
