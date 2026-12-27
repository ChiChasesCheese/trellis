// The first page and the header: who made this, the interface language, the fold of untouched domains.
import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";
import { readProfile, type Site } from "./contract";
import { createLoader } from "./loader";
import { fakeFetch, fixtureLoader } from "./testkit";

beforeEach(() => {
  localStorage.clear();
  location.hash = "";
});
afterEach(cleanup);

const profile = {
  author: { name: "someone", url: "https://example.com/someone" },
  about: { zh: "关于这页。", en: "About this page." },
  links: [
    { kind: "source", label: { zh: "源码", en: "Source" }, url: "https://example.com/src" },
    { label: { zh: "设计决定", en: "Decisions" }, url: "https://example.com/adr" },
  ],
};
const withProfile = (p: object = profile) => fixtureLoader({ "site.json": (s: any) => ({ ...s, ...p }) });
const ready = () => screen.findByRole("link", { name: /甲 Alpha/ });

describe("who made this", () => {
  it("has a main landmark, one h1, the about text, the author and the links", async () => {
    render(<App loader={withProfile()} />);
    await ready();
    expect(screen.getByRole("main")).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["Trellis 样例"]);
    expect(screen.getByText("关于这页。")).toBeTruthy();
    expect(screen.getByRole("link", { name: "someone" }).getAttribute("href")).toBe("https://example.com/someone");
    expect(screen.getByRole("link", { name: "设计决定" }).getAttribute("href")).toBe("https://example.com/adr");
    expect(document.querySelector(".hdr .src")!.getAttribute("href")).toBe("https://example.com/src");
  });

  it("keeps the source link on a domain page", async () => {
    location.hash = "#/d/alpha";
    render(<App loader={withProfile()} />);
    await screen.findByRole("searchbox");
    expect(document.querySelector(".hdr .src")!.textContent).toBe("源码");
  });

  it("draws no link for a script or relative url", () => {
    const p = readProfile(
      {
        author: { name: "x", url: "javascript:alert(1)" },
        links: [
          { kind: "source", label: { zh: "a" }, url: " JaVaScript:alert(1)" },
          { label: { zh: "b" }, url: "data:text/html,<script>1</script>" },
          { label: { zh: "c" }, url: "//evil.example/x" },
          { label: { zh: "d" }, url: "java\tscript:alert(1)" },
        ],
      } as unknown as Site,
      "zh",
      false,
    );
    expect(p.author).toEqual({ name: "x", href: null });
    expect(p.links).toEqual([]);
  });

  it("survives wrong types", () => {
    const bad = { author: "x", about: { zh: 5, en: { a: 1 } }, links: "nope", title: "t" } as unknown as Site;
    expect(readProfile(bad, "zh", false)).toEqual({ about: null, author: null, links: [] });
    expect(readProfile({ links: [null, 3, { label: "s", url: "https://a.example" }] } as unknown as Site, "en", false).links).toEqual([]);
  });

  it("gives a foreign data folder no links at all, only text", async () => {
    const loader = createLoader({ base: "http://localhost/atlas-data/", external: true }, { fetchImpl: fakeFetch({ "site.json": (s: any) => ({ ...s, ...profile }) }), delayMs: 1 });
    render(<App loader={loader} />);
    await screen.findByText("关于这页。");
    expect(screen.getByText(/someone/).closest("a")).toBeNull();
    expect(document.querySelector('a[href^="https://example.com"]')).toBeNull();
  });
});

describe("interface language", () => {
  it("toggles here, is remembered, sets <html lang> and leaves content titles alone", async () => {
    render(<App loader={withProfile()} />);
    await ready();
    fireEvent.click(screen.getByRole("button", { name: /EN/ }));
    await screen.findByText("About this page.");
    expect(document.documentElement.lang).toBe("en");
    expect(localStorage.getItem("atlas-lang")).toBe("en");
    expect(screen.getByRole("link", { name: /甲 Alpha/ })).toBeTruthy();
    expect(screen.getByText(/progress updated to/)).toBeTruthy();
    cleanup();
    render(<App loader={withProfile()} />);
    await screen.findByText("About this page.");
    fireEvent.click(screen.getByRole("button", { name: /中文/ }));
    await screen.findByText("关于这页。");
    expect(document.documentElement.lang).toBe("zh-CN");
  });

  it("explains the numbers in the interface language, with the export's thresholds", async () => {
    localStorage.setItem("atlas-lang", "en");
    render(<App loader={fixtureLoader()} />);
    await ready();
    const dd = [...document.querySelectorAll(".defs dd")].map((e) => e.textContent).join(" ");
    expect(dd).toContain("0.55");
    expect(dd).not.toMatch(/[一-鿿]/);
  });
});

describe("domains not started", () => {
  it("fold into one disclosure row", async () => {
    render(<App loader={fixtureLoader()} />);
    await ready();
    expect(screen.queryByRole("link", { name: /乙 Beta/ })).toBeNull();
    const more = screen.getByRole("button", { name: /还没开始的 1 个/ });
    expect(more.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(more);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: /乙 Beta/ })).toBeTruthy();
  });

  it("do not fold when nothing at all is studied", async () => {
    const loader = fixtureLoader({ "index.json": (o: any) => ({ ...o, snapshot_date: null, domains: o.domains.map((d: any) => ({ ...d, studied: null })) }) });
    render(<App loader={loader} />);
    await ready();
    expect(screen.getByRole("link", { name: /乙 Beta/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /还没开始/ })).toBeNull();
  });
});
