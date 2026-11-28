// Test helpers: the repo's generated fixture (tests/fixtures/atlas/data, written by `trellis export` from a synthetic
// skeleton) served through a fake fetch.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createLoader, type DataSource } from "./loader";

// vitest runs from atlas/app
export const FIXTURE_DIR = resolve(process.cwd(), "../../tests/fixtures/atlas/data") + "/";
export const BASE = "http://localhost/atlas-data/";
export const SOURCE: DataSource = { base: BASE, external: false };

export type Overrides = Record<string, unknown | ((orig: unknown) => unknown) | number>;

/** `overrides[path]`: a number is an HTTP status, a function edits the parsed JSON, any other value replaces it. */
export function fakeFetch(overrides: Overrides = {}): typeof fetch & { calls: string[] } {
  const calls: string[] = [];
  const f = (async (input: RequestInfo | URL) => {
    const path = String(input).replace(BASE, "");
    calls.push(path);
    const o = overrides[path];
    if (typeof o === "number") return new Response("no", { status: o });
    let raw: string;
    try {
      raw = readFileSync(FIXTURE_DIR + path, "utf8");
    } catch {
      if (o === undefined) return new Response("missing", { status: 404 });
      raw = "{}";
    }
    if (o !== undefined && path.endsWith(".json")) {
      const val = typeof o === "function" ? (o as (x: unknown) => unknown)(JSON.parse(raw)) : o;
      return new Response(JSON.stringify(val), { status: 200 });
    }
    return new Response(raw, { status: 200 });
  }) as typeof fetch & { calls: string[] };
  f.calls = calls;
  return f;
}

export function fixtureLoader(overrides: Overrides = {}) {
  return createLoader(SOURCE, { fetchImpl: fakeFetch(overrides), delayMs: 1 });
}

export const fixtureJson = <T = any>(path: string): T => JSON.parse(readFileSync(FIXTURE_DIR + path, "utf8"));
export const fixtureCards = (dom: string) =>
  readFileSync(FIXTURE_DIR + `d/${dom}/cards.jsonl`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
