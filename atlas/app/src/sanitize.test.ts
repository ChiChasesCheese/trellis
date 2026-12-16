import { describe, expect, it } from "vitest";
import { renderCard, safeHttpUrl } from "./sanitize";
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

  it("bolds next to CJK punctuation the way the Anki build does, where CommonMark leaves the ** as text", () => {
    expect(renderCard("**以 `[DONE]` 结束。**自己写后端")).toContain("<strong>以 <code>[DONE]</code> 结束。</strong>自己写后端");
    expect(renderCard("是**“快”**吗")).toContain("是<strong>“快”</strong>吗");
    expect(renderCard("**A。**中文 **B** 后")).toContain("<strong>A。</strong>中文 <strong>B</strong> 后");
  });

  it("leaves ** alone where neither rule bolds: spaced, unclosed, inside code or a link, *** runs", () => {
    for (const s of ["a ** b ** c", "无闭合 **开头。", "f(**kwargs) 和 **kwargs 两处", "***三星。***中文"])
      expect(renderCard(s)).not.toContain("<strong>");
    expect(renderCard("**结束。**中 `x**y` 后")).toContain("<strong>结束。</strong>中 <code>x**y</code> 后");
    expect(renderCard("**链接 [a**b](https://x.y) 后。**继续")).toContain("后。</strong>继续");
  });
  it("links open safely", () => {
    expect(renderCard("[a](https://example.com)")).toContain('rel="noopener noreferrer"');
  });
  it("drops images when the data is external", () => {
    expect(renderCard(`<img src="https://evil.example/x.png">`, { external: true })).not.toContain("<img");
    expect(renderCard(`<img src="https://x.example/x.png">`)).toContain("<img");
  });
});

const dom = (html: string) => {
  const root = document.createElement("div");
  root.innerHTML = html;
  return root;
};

describe("renderCard: the allowlist", () => {
  const FORBIDDEN: [string, string][] = [
    ["image", `<svg><image href="https://evil.example/x.png"/></svg>`],
    ["use", `<svg><use href="#a"/></svg>`],
    ["foreignObject", `<svg><foreignObject><p>x</p></foreignObject></svg>`],
    ["button", `<button>go</button>`],
    ["input", `<input name=q>`],
    ["textarea", `<textarea>x</textarea>`],
    ["select", `<select><option>a</option></select>`],
    ["audio", `<audio src="https://x.example/a.mp3"></audio>`],
    ["video", `<video src="https://x.example/a.mp4"></video>`],
    ["iframe", `<iframe src="https://x.example"></iframe>`],
    ["object", `<object data="https://x.example"></object>`],
    ["embed", `<embed src="https://x.example">`],
  ];
  for (const [tag, html] of FORBIDDEN)
    it(`drops <${tag}>`, () => {
      const out = renderCard(html);
      expect(out.toLowerCase()).not.toContain("<" + tag.toLowerCase());
      expect(out).not.toContain("evil.example/x.png");
    });

  it("drops id, name, class and style from card html", () => {
    const out = dom(renderCard(`<div id="app" class="pres" style="position:fixed;inset:0" name="x" data-x="1">hi</div><a name="n" id="m" class="btn">a</a>`));
    for (const el of out.querySelectorAll("*")) {
      for (const a of ["id", "name", "class", "style", "data-x"]) expect(el.hasAttribute(a)).toBe(false);
    }
  });

  it("a card cannot cover the page: no style, class or id survives, in svg too", () => {
    const html = renderCard(
      `<div class="pres" style="position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:99">x</div>` +
        `<svg class="pres" style="position:fixed;inset:0" width="99999" height="99999" id="app"><rect style="fill:red" class="x" width="9" height="9"/></svg>`,
    );
    const out = dom(html);
    expect(html).not.toMatch(/style=|class=/);
    expect(out.querySelector("[id='app']")).toBeNull();
  });

  it("keeps a marker working: svg ids are renamed per card and the reference follows", () => {
    const svg = `<svg viewBox="0 0 10 10"><defs><marker id="arr" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto"><path d="M0 0L4 2L0 4z"/></marker></defs><line x1="0" y1="0" x2="9" y2="9" stroke="#333" marker-end="url(#arr)"/></svg>`;
    const a = dom(renderCard(svg));
    const b = dom(renderCard(svg));
    const idA = a.querySelector("marker")!.id;
    const idB = b.querySelector("marker")!.id;
    expect(idA).toMatch(/^ix\d+-arr$/);
    expect(idA).not.toBe(idB);
    expect(a.querySelector("line")!.getAttribute("marker-end")).toBe(`url(#${idA})`);
  });

  it("drops a url() that points anywhere but inside the card", () => {
    const out = dom(renderCard(`<svg><rect width="3" height="3" fill="url(https://evil.example/p.svg#a)" stroke="url(#nope-not-here)"/></svg>`));
    expect(out.querySelector("rect")!.hasAttribute("fill")).toBe(false);
  });

  it("only http and https URLs survive in href and src", () => {
    const out = dom(renderCard(`<a href="mailto:a@b.c">m</a><a href="/local">l</a><a href="#x">h</a><a href="data:text/html,x">d</a><a href="https://ok.example/p">ok</a>`));
    const hrefs = [...out.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual([null, null, null, null, "https://ok.example/p"]);
  });

  it("external data: no URL remains in any href or src, and no image", () => {
    const html = renderCard(
      `<a href="https://evil.example/">x</a><img src="https://evil.example/p.png"><svg><image href="https://evil.example/q.png"/><a xlink:href="https://evil.example/"><text>t</text></a></svg>`,
      { external: true },
    );
    expect(html).not.toContain("evil.example");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<image");
  });

  it("keeps the language class on code, and nothing else", () => {
    expect(renderCard("```mermaid\ngraph TD\n```")).toContain('class="language-mermaid"');
    expect(renderCard(`<code class="pres">x</code>`)).not.toContain("class=");
  });

  it("images in normal data load lazily with no referrer", () => {
    const out = renderCard(`<img src="https://ok.example/p.png" alt="p">`);
    expect(out).toContain('referrerpolicy="no-referrer"');
  });
});

describe("safeHttpUrl", () => {
  it("accepts http and https only", () => {
    expect(safeHttpUrl("https://a.example/x")).toBe("https://a.example/x");
    expect(safeHttpUrl("http://a.example/")).toBe("http://a.example/");
    for (const bad of ["javascript:alert(1)", "data:text/html,x", "ftp://a/x", "//a.example/x", "relative/path", "", undefined]) expect(safeHttpUrl(bad)).toBeNull();
  });
});
