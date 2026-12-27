import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./watch";

// axe sees missing names, roles, landmarks and contrast; focus, titles and announcements are in journeys.spec.ts.
const ROUTES: [string, string, string][] = [
  ["overview", "/", ".cat tbody tr"],
  ["a domain", "/#/d/alpha", ".mm .nn, [role=treegrid]"],
  ["a node", "/#/d/alpha/n/basics.one", ".pane h2, .pane h1"],
  ["a card", "/#/d/alpha/c/alpha-mermaid-1", ".pane"],
  ["presenting", "/#/present/alpha", "[role=dialog]"],
  ["an unknown domain", "/#/d/nope", "main"],
];

for (const theme of ["light", "dark"] as const)
  for (const [name, url, ready] of ROUTES)
    test(`axe finds nothing on ${name}, ${theme}`, async ({ page, bad }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(url);
      await expect(page.locator(ready).first()).toBeVisible();
      const { violations } = await new AxeBuilder({ page })
        // axe lets a skip link sit outside the landmarks when it knows one by its #id; under a hash router ours is a route
        .exclude(".skip")
       .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
      if (url.endsWith("nope")) bad.length = 0; // the browser logs the 404 this test asks for
    });
