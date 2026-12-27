// The layers of a card and the three results are read by colour, so every look sets them, in the light, in the dark, and in
// the dark the system asks for; and every one of them is legible on both grounds.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const INKS = ["text", "ask", "head", "code", "miss", "half", "had"];
const read = (f: string) => readFileSync(resolve(process.cwd(), "src", f), "utf8");
const tokens = (css: string) => Object.fromEntries([...css.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1]!, m[2]!]));
/** the three blocks of a stylesheet, by selector, in the order every look keeps: light, system dark, chosen dark */
const blocks = (css: string, selector: RegExp) => [...css.matchAll(selector)].map((m) => tokens(css.slice(m.index, css.indexOf("}", m.index))));

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};
const base = blocks(read("styles/tokens.css"), /:root\[data-theme="light"\] \{|:root:not\(\[data-theme="light"\]\) \{|:root\[data-theme="dark"\] \{/g);

describe.each(["proof", "kraft", "blueprint", "bench"])("%s", (look) => {
  const own = blocks(read(`lab/looks/${look}/${look}.css`), new RegExp(`:root\\[data-look="${look}"\\](:not\\(\\[data-theme="light"\\]\\)|\\[data-theme="dark"\\])? \\{`, "g"));
  it("sets every colour in all three blocks", () => {
    expect(own).toHaveLength(3);
    for (const b of own) expect(Object.keys(b)).toEqual(expect.arrayContaining(INKS));
    expect(own[1]).toEqual(own[2]);
  });
  it("is legible: 4.5:1 on the page and on a card", () => {
    const low = own.flatMap((b, i) => {
      const all = { ...base[i], ...b };
      return INKS.flatMap((k) => (["stock", "card"] as const).map((g) => [`${i} --${k} on --${g}`, ratio(all[k]!, all[g]!)] as const));
    }).filter(([, r]) => r < 4.5);
    expect(low).toEqual([]);
  });
  it("shows a card not studied yet: its empty mark stands out from the page", () => {
    own.forEach((b, i) => {
      const all = { ...base[i], ...b };
      for (const g of ["stock", "card"] as const) expect(ratio(all["tick-empty"]!, all[g]!)).toBeGreaterThanOrEqual(i ? 3 : 2.5);
    });
  });
});
