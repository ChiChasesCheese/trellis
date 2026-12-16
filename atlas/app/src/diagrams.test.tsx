import { render, waitFor } from "@testing-library/preact";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Card } from "./components/CardStack";
import { ThemeCtx } from "./context";
import { renderDiagrams, resetDiagrams, themeVariables } from "./diagrams";
import { getStrings } from "./strings";

// the real library is heavy and needs a layout engine: the tests stand in for it
const mm = vi.hoisted(() => ({ initialize: vi.fn(), render: vi.fn(), loaded: vi.fn() }));
vi.mock("mermaid", () => {
  mm.loaded();
  return { default: { initialize: mm.initialize, render: mm.render } };
});

const SVG = (extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 400 100" width="100%" style="max-width:400px"><g><text x="1" y="9">ok</text>${extra}</g></svg>`;
const t = getStrings("zh");
const box = (html: string) => {
  const d = document.createElement("div");
  d.innerHTML = html;
  document.body.appendChild(d);
  return d;
};
const BLOCK = `<pre><code class="language-mermaid">graph TD\n  A --> B</code></pre>`;

beforeEach(() => {
  resetDiagrams();
  mm.initialize.mockClear();
  mm.render.mockReset();
  mm.render.mockImplementation(async () => ({ svg: SVG() }));
  document.body.innerHTML = "";
  window.requestAnimationFrame = ((f: FrameRequestCallback) => setTimeout(() => f(0), 0) as unknown as number) as typeof requestAnimationFrame;
});

describe("renderDiagrams", () => {
  it("replaces a mermaid block by a figure.diagram holding the svg", async () => {
    const d = box(BLOCK);
    await renderDiagrams(d, "c1:q", "light", t);
    expect(d.querySelector("pre")).toBeNull();
    const fig = d.querySelector("figure.diagram")!;
    expect(fig.querySelector("svg")).toBeTruthy();
    expect(fig.getAttribute("data-src")).toContain("A --> B");
    expect(mm.render).toHaveBeenCalledWith(expect.stringMatching(/^mmd-\d+$/), expect.stringContaining("A --> B"));
  });

  it("draws a diagram at its own width, never enlarged; a wide one may shrink to 70% and then scrolls", async () => {
    const d = box(BLOCK);
    await renderDiagrams(d, "c1:q", "light", t);
    const svg = d.querySelector("figure.diagram svg") as SVGElement;
    expect(svg.getAttribute("width")).toBe("400");
    expect(svg.style.maxWidth).toBe("100%");
    expect(svg.style.minWidth).toBe("280px");
  });

  it("initialises in strict mode with the page's tokens, and again after a theme switch", async () => {
    document.documentElement.style.setProperty("--card", "#ffffff");
    document.documentElement.style.setProperty("--stock", "#f6f7f5");
    document.documentElement.style.setProperty("--rule-strong", "rgba(29,33,37,.2)");
    const d = box(BLOCK);
    await renderDiagrams(d, "c1:q", "light", t);
    const cfg = mm.initialize.mock.calls[0]![0];
    expect(cfg).toMatchObject({ startOnLoad: false, securityLevel: "strict", theme: "base" });
    expect(cfg.sequence).toMatchObject({ wrap: true, actorMargin: 12, diagramMarginX: 8 }); // a phone column: messages wrap, actors sit close
    expect(cfg.themeVariables.mainBkg).toBe("#ffffff");
    expect(cfg.themeVariables.primaryBorderColor).toMatch(/^#[0-9a-f]{6}$/);
    await renderDiagrams(d, "c1:q", "dark", t); // redraws from the source kept on the figure
    expect(mm.initialize).toHaveBeenCalledTimes(2);
    expect(mm.render).toHaveBeenCalledTimes(2);
    expect(d.querySelectorAll("figure.diagram")).toHaveLength(1);
  });

  it("keeps a drawn diagram per (card, theme): the same card is not drawn twice", async () => {
    await renderDiagrams(box(BLOCK), "c1:q", "light", t);
    await renderDiagrams(box(BLOCK), "c1:q", "light", t);
    expect(mm.render).toHaveBeenCalledTimes(1);
    await renderDiagrams(box(BLOCK), "c1:q", "dark", t);
    expect(mm.render).toHaveBeenCalledTimes(2);
  });

  it("a block that does not parse stays as code, with a one-line note", async () => {
    mm.render.mockRejectedValue(new Error("Parse error"));
    const d = box(BLOCK);
    await renderDiagrams(d, "c2:q", "light", t);
    expect(d.querySelector("pre code")).toBeTruthy();
    expect(d.querySelector("figure")).toBeNull();
    expect(d.querySelector(".diagram-note")!.textContent).toBe(t.diagramFailed);
    await renderDiagrams(d, "c2:q", "light", t);
    expect(d.querySelectorAll(".diagram-note")).toHaveLength(1);
  });

  it("one bad block does not stop the next", async () => {
    mm.render.mockRejectedValueOnce(new Error("bad")).mockResolvedValue({ svg: SVG() });
    const d = box(BLOCK + BLOCK);
    await renderDiagrams(d, "c3:q", "light", t);
    expect(d.querySelectorAll("figure.diagram")).toHaveLength(1);
    expect(d.querySelectorAll(".diagram-note")).toHaveLength(1);
  });

  it("never follows a link in a diagram and strips handlers and scripts", async () => {
    mm.render.mockResolvedValue({ svg: SVG(`<a href="https://evil.example/" xlink:href="https://evil.example/"><text onclick="x()">t</text></a><script>alert(1)</script><rect onload="x()"/>`) });
    const d = box(BLOCK);
    await renderDiagrams(d, "c4:q", "light", t);
    const fig = d.querySelector("figure.diagram")!;
    expect(fig.querySelector("a, script")).toBeNull();
    expect(fig.innerHTML).not.toMatch(/evil\.example|onclick|onload/);
  });

  it("draws a label with a line break: the library writes it as HTML (<br>, &nbsp;) inside foreignObject", async () => {
    mm.render.mockResolvedValue({ svg: SVG(`<foreignObject width="90" height="40"><div xmlns="http://www.w3.org/1999/xhtml"><span class="nodeLabel"><p>加共同作者<br>成功&nbsp;</p></span></div></foreignObject>`) });
    const d = box(BLOCK);
    await renderDiagrams(d, "c5:q", "light", t);
    const fig = d.querySelector("figure.diagram")!;
    expect(fig).not.toBeNull();
    expect(d.querySelector(".diagram-note")).toBeNull();
    expect(fig.querySelector("svg")!.getAttribute("viewBox")).toBe("0 0 400 100");
    expect(fig.querySelector(".nodeLabel p")!.innerHTML).toBe("加共同作者<br>成功&nbsp;");
  });

  it("drops the hyphen the library puts where it breaks a Chinese label, and keeps a real one", async () => {
    mm.render.mockResolvedValue({ svg: SVG(`<text>验身份、权限-</text><text>、hash</text><text>pre-</text>`) });
    const d = box(BLOCK);
    await renderDiagrams(d, "c6:q", "light", t);
    const texts = Array.from(d.querySelectorAll("figure.diagram text")).map((n) => n.textContent);
    expect(texts).toEqual(["ok", "验身份、权限", "、hash", "pre-"]);
  });

  it("does not load the library for a card without a mermaid block", async () => {
    mm.loaded.mockClear();
    await renderDiagrams(box("<p>no diagram</p><pre><code>plain</code></pre>"), "c5:q", "light", t);
    expect(mm.loaded).not.toHaveBeenCalled();
    expect(mm.render).not.toHaveBeenCalled();
  });

  it("reads #rrggbbaa, which is how the build writes a translucent token", () => {
    document.documentElement.style.setProperty("--stock", "#000000");
    document.documentElement.style.setProperty("--card", "#101010");
    document.documentElement.style.setProperty("--rule-strong", "#ffffff80");
    expect(themeVariables().primaryBorderColor).toBe("#888888");
  });

  it("reads a theme from the tokens, laying rgba over its background", () => {
    document.documentElement.style.setProperty("--stock", "#000000");
    document.documentElement.style.setProperty("--rule-strong", "rgba(255,255,255,.5)");
    document.documentElement.style.setProperty("--card", "#101010");
    expect(themeVariables().primaryBorderColor).toBe("#888888");
  });
});

describe("a card with a mermaid fence", () => {
  const card = { schema: "trellis.card/1", id: "m1", node: "n", type: "qa" as const, step: null, q: "流程", a: "```mermaid\ngraph TD\n  A --> B\n```", tags: [] };
  it("draws the back's diagram once the back is shown, in the theme the page has", async () => {
    const { container, getByRole } = render(
      <ThemeCtx.Provider value="dark">
        <Card card={card} external={false} />
      </ThemeCtx.Provider>,
    );
    expect(mm.render).not.toHaveBeenCalled(); // the back is hidden: nothing drawn yet
    getByRole("button", { name: "看背面" }).click();
    await waitFor(() => expect(container.querySelector(".ix-a figure.diagram svg")).toBeTruthy());
    expect(container.querySelector(".ix-a pre")).toBeNull();
  });

  it("draws the same way when the data is external", async () => {
    const { container, getByRole } = render(<Card card={card} external />);
    getByRole("button", { name: "看背面" }).click();
    await waitFor(() => expect(container.querySelector(".ix-a figure.diagram svg")).toBeTruthy());
  });
});

describe("a diagram's words on a translation proxy", () => {
  it("finds the runs that start and end in Chinese, never mermaid's syntax", async () => {
    const { cjkRuns } = await import("./diagrams");
    const src = 'flowchart TD\n  A["PyTorch 模型"] --> B["图捕获"]\n  subgraph 存储层\n  C -- 写入 --> D[(数据库)]\n  end';
    expect(cjkRuns(src)).toEqual(["模型", "图捕获", "存储层", "写入", "数据库"]);
  });

  it("puts translations in place and strips what mermaid would read as syntax", async () => {
    const { translateSource } = await import("./diagrams");
    const src = 'flowchart TD\n  A["PyTorch 模型"] --> B["图捕获"]\n  C -- 写入 --> D[(数据库)]';
    const tr = new Map([["模型", "model"], ["图捕获", 'graph "capture" (FX)'], ["写入", "writes"]]);
    expect(translateSource(src, tr)).toBe('flowchart TD\n  A["PyTorch model"] --> B["graph capture FX"]\n  C -- writes --> D[(数据库)]');
  });
});
