import { describe, expect, it } from "vitest";
import { checkSchema, createLoader, describeError, HttpError, NotJsonError, resolveSource, SchemaError, ShapeError } from "./loader";
import { getStrings } from "./strings";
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
  it("reads where a card lives, so a link to it fetches one branch file", async () => {
    const l = fixtureLoader();
    const d = await l.domain("alpha");
    const where = await l.where(d.card_where!);
    expect(where["alpha-mermaid-1"]).toBe("media");
    expect((await l.cards("alpha", where["alpha-mermaid-1"], d.card_files)).some((c) => c.id === "alpha-mermaid-1")).toBe(true);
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

describe("html instead of json", () => {
  const html = (calls: string[]) =>
    (async (u: RequestInfo | URL) => {
      calls.push(String(u));
      return new Response("<!doctype html><title>x</title>", { status: 200, headers: { "content-type": "text/html" } });
    }) as typeof fetch;
  it("index.json that is a web page fails at once with a clear message", async () => {
    const calls: string[] = [];
    const l = createLoader(SOURCE, { fetchImpl: html(calls), delayMs: 1 });
    await expect(l.index()).rejects.toThrow(/不是 JSON|JSON/);
    expect(calls).toHaveLength(1);
  });
  it("so does site.json, instead of quietly taking the defaults", async () => {
    const calls: string[] = [];
    const l = createLoader(SOURCE, { fetchImpl: html(calls), delayMs: 1 });
    await expect(l.site()).rejects.toThrow(NotJsonError);
    expect(calls).toHaveLength(1);
  });
  it("a body that starts with < is caught even under a json content type", async () => {
    const f = (async () => new Response("<html></html>", { status: 200, headers: { "content-type": "application/json" } })) as typeof fetch;
    await expect(createLoader(SOURCE, { fetchImpl: f, delayMs: 1 }).index()).rejects.toThrow(NotJsonError);
  });
  it("describeError words it in the site language", () => {
    expect(describeError(new NotJsonError("index.json"), getStrings("en"))).toMatch(/did not return JSON/);
    expect(describeError(new HttpError(500, "u"), getStrings("zh"))).toBe("u 返回 500");
    expect(describeError(new SchemaError("i", "index", "trellis.index/2", 1), getStrings("en"))).toMatch(/reads only trellis\.index\/1/);
  });
});

const FILES = { basics: "d/alpha/cards/basics.jsonl", hard: "d/alpha/cards/hard.jsonl", media: "d/alpha/cards/media.jsonl" };
describe("cards: per file", () => {
  const spyFetch = (calls: string[]) =>
    (async (u: RequestInfo | URL) => (calls.push(String(u).replace(BASE, "")), fakeFetch()(u))) as typeof fetch;
  it("reads the branch file when the domain doc lists it, and caches per file", async () => {
    const calls: string[] = [];
    const l = createLoader(SOURCE, { fetchImpl: spyFetch(calls), delayMs: 1 });
    const a = await l.cards("alpha", "basics", FILES);
    await l.cards("alpha", "basics", FILES);
    expect(a.length).toBe(7);
    expect(calls).toEqual(["d/alpha/cards/basics.jsonl"]);
  });
  it("reads the whole file for a branch the domain doc does not list", async () => {
    const calls: string[] = [];
    const l = createLoader(SOURCE, { fetchImpl: spyFetch(calls), delayMs: 1 });
    expect((await l.cards("alpha", "hard", { basics: FILES.basics! })).length).toBe(14);
    expect(calls).toEqual(["d/alpha/cards.jsonl"]);
  });
  it("falls back to the whole file when a listed branch file is missing", async () => {
    const calls: string[] = [];
    const spy = (async (u: RequestInfo | URL) => (calls.push(String(u)), fakeFetch()(u))) as typeof fetch;
    const l2 = createLoader(SOURCE, { fetchImpl: spy, delayMs: 1 });
    expect((await l2.cards("alpha", "basics", { basics: "d/alpha/cards/gone.jsonl" })).length).toBe(14);
  });
});

describe("shape", () => {
  it("a document with the right schema id but no field every reader needs fails at once, with the field named", async () => {
    const l = fixtureLoader({ "index.json": { schema: "trellis.index/1" }, "d/alpha.json": (d: unknown) => ({ ...(d as object), nodes: null }) });
    await expect(l.index()).rejects.toThrow(ShapeError);
    await expect(l.domain("alpha")).rejects.toThrow(/nodes/);
    expect(describeError(new ShapeError("index.json", "domains"), getStrings("en"))).toMatch(/lacks the field domains/);
  });
  it("the fixture passes", async () => {
    const l = fixtureLoader();
    await expect(l.index()).resolves.toBeTruthy();
    await expect(l.daily()).resolves.toBeTruthy();
  });
});
