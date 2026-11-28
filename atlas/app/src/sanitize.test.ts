import { describe, expect, it } from "vitest";
import { renderCard } from "./sanitize";
import { fixtureCards } from "./testkit";

const HOSTILE = [
  `<script>alert(1)</script>ok`,
  `<img src=x onerror="alert(1)">`,
  `<a href="javascript:alert(1)">x</a>`,
  `[x](javascript:alert(1))`,
  `<svg onload="alert(1)"><circle r="2" onclick="x()"/></svg>`,
  `<svg><foreignObject><div onmouseover="x()">hi</div></foreignObject></svg>`,
  `<iframe src="https://evil.example"></iframe>`,
  `<style>*{display:none}</style>text`,
  `<div style="background:url(javascript:alert(1))" onmouseover="x()">d</div>`,
  `<form action="https://evil.example"><input name=pw></form>`,
  `<svg><a xlink:href="javascript:alert(1)"><text>x</text></a></svg>`,
];

function check(html: string) {
  const root = document.createElement("div");
  root.innerHTML = html;
  expect(root.querySelector("script,style,iframe,foreignObject,foreignobject,form,input")).toBeNull();
  for (const el of root.querySelectorAll("*")) {
    for (const a of el.getAttributeNames()) {
      expect(a.startsWith("on")).toBe(false);
      expect(el.getAttribute(a)!.trim().toLowerCase().startsWith("javascript:")).toBe(false);
    }
  }
  expect(html.toLowerCase()).not.toContain("javascript:");
}

describe("renderCard", () => {
  it("strips script, handlers and javascript: from hostile input", () => {
    for (const h of HOSTILE) check(renderCard(h));
  });
  it("cleans the fixture's hostile card", () => {
    const card = fixtureCards("alpha").find((c) => c.id === "alpha-hostile-1")!;
    check(renderCard(card.a));
    check(renderCard(card.q));
  });
  it("keeps inline SVG from the fixture", () => {
    const card = fixtureCards("alpha").find((c) => c.id === "alpha-svg-1")!;
    const html = renderCard(card.a);
    expect(html).toContain("<svg");
    expect(html).toMatch(/<(path|rect|circle|line|polyline|text)\b/);
  });
  it("renders mermaid fences as code", () => {
    const card = fixtureCards("alpha").find((c) => c.id === "alpha-mermaid-1")!;
    expect(renderCard(card.a)).toMatch(/<pre><code class="language-mermaid">/);
  });
  it("renders markdown, tables and keeps text like a < b", () => {
    const h = renderCard("**粗体**\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n`Map<K, V>`");
    expect(h).toContain("<strong>粗体</strong>");
    expect(h).toContain("<table>");
    expect(h).toContain("Map&lt;K, V&gt;");
  });
  it("links open safely", () => {
    expect(renderCard("[a](https://example.com)")).toContain('rel="noopener noreferrer"');
  });
  it("drops images when the data is external", () => {
    expect(renderCard(`<img src="https://evil.example/x.png">`, { external: true })).not.toContain("<img");
    expect(renderCard(`<img src="https://x.example/x.png">`)).toContain("<img");
  });
});
