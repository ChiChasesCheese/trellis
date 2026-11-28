import { describe, expect, it } from "vitest";
import { checkSchema, createLoader, resolveSource, SchemaError } from "./loader";
import { BASE, SOURCE, fakeFetch, fixtureLoader } from "./testkit";

describe("resolveSource", () => {
  it("defaults to ./atlas-data/ beside the page", () => {
    expect(resolveSource("", "https://x.io/trellis/index.html")).toEqual({ base: "https://x.io/trellis/atlas-data/", external: false });
  });
  it("accepts a same-origin ?data= quietly", () => {
    const s = resolveSource("?data=/mine/data", "https://x.io/");
    expect(s).toEqual({ base: "https://x.io/mine/data/", external: false });
  });
  it("flags another origin as external", () => {
    expect(resolveSource("?data=https://evil.example/d/", "https://x.io/").external).toBe(true);
  });
  it("falls back for non-http schemes", () => {
    const s = resolveSource("?data=javascript:alert(1)", "https://x.io/");
    expect(s.base).toBe("https://x.io/atlas-data/");
    expect(s.external).toBe(false);
  });
});

describe("schema major", () => {
  it("accepts the supported major", () => {
    expect(() => checkSchema({ schema: "trellis.index/1" }, "index", "index.json")).not.toThrow();
  });
  it("refuses another major with a clear message", () => {
    expect(() => checkSchema({ schema: "trellis.index/2" }, "index", "index.json")).toThrow(/trellis\.index\/2.*只读 trellis\.index\/1/);
  });
  it("refuses another kind", () => {
    expect(() => checkSchema({ schema: "trellis.card/1" }, "index", "index.json")).toThrow(SchemaError);
  });
  it("the loader surfaces it and does not retry it", async () => {
    const f = fakeFetch({ "index.json": (o: any) => ({ ...o, schema: "trellis.index/2" }) });
    const l = createLoader(SOURCE, { fetchImpl: f, delayMs: 1 });
    await expect(l.index()).rejects.toThrow(SchemaError);
    expect(f.calls.filter((c) => c === "index.json")).toHaveLength(1);
  });
});

describe("loader", () => {
  it("reads the fixture", async () => {
    const l = fixtureLoader();
    expect((await l.index()).domains.map((d) => d.id)).toEqual(["alpha", "beta", "gamma"]);
    expect((await l.domain("alpha")).nodes.length).toBe(13);
    expect((await l.cards("alpha")).length).toBe(14);
    expect((await l.site()).show_next).toBe(true);
  });
  it("retries twice on a server error, then gives up", async () => {
    let n = 0;
    const flaky = (async (u: RequestInfo | URL) => {
      n++;
      return n < 3 ? new Response("x", { status: 503 }) : fakeFetch()(u);
    }) as typeof fetch;
    const ok = await createLoader(SOURCE, { fetchImpl: flaky, delayMs: 1 }).index();
    expect(n).toBe(3);
    expect(ok.domains.length).toBe(3);

    let m = 0;
    const dead = (async () => (m++, new Response("x", { status: 500 }))) as typeof fetch;
    await expect(createLoader(SOURCE, { fetchImpl: dead, delayMs: 1 }).index()).rejects.toThrow(/500/);
    expect(m).toBe(3);
  });
  it("does not retry a 404", async () => {
    let n = 0;
    const gone = (async () => (n++, new Response("x", { status: 404 }))) as typeof fetch;
    await expect(createLoader(SOURCE, { fetchImpl: gone, delayMs: 1 }).domain("nope")).rejects.toThrow(/404/);
    expect(n).toBe(1);
  });
  it("forgets a failure so retry asks again", async () => {
    let fail = true;
    const f = (async (u: RequestInfo | URL) => (fail ? new Response("x", { status: 404 }) : fakeFetch()(u))) as typeof fetch;
    const l = createLoader(SOURCE, { fetchImpl: f, delayMs: 1 });
    await expect(l.index()).rejects.toThrow();
    fail = false;
    await expect(l.index()).resolves.toBeTruthy();
  });
  it("uses defaults when site.json is missing (older export)", async () => {
    const s = await fixtureLoader({ "site.json": 404 }).site();
    expect(s.expand_depth).toBe(2);
    expect(s.show_next).toBe(true);
  });
  it("builds urls under the data base", async () => {
    const f = fakeFetch();
    await createLoader(SOURCE, { fetchImpl: f }).domain("alpha");
    expect(f.calls).toEqual(["d/alpha.json"]);
    expect(BASE.endsWith("/")).toBe(true);
  });
});
