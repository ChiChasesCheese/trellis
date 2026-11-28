import { describe, expect, it } from "vitest";
import { hrefFor, parseHash } from "./router";

describe("router", () => {
  it("reads every route", () => {
    expect(parseHash("")).toEqual({ name: "overview" });
    expect(parseHash("#/d/alpha")).toEqual({ name: "domain", id: "alpha", node: null, card: null });
    expect(parseHash("#/d/alpha/n/basics.one")).toEqual({ name: "domain", id: "alpha", node: "basics.one", card: null });
    expect(parseHash("#/d/alpha/c/alpha-one-2")).toEqual({ name: "domain", id: "alpha", node: null, card: "alpha-one-2" });
    expect(parseHash("#/present/alpha")).toEqual({ name: "present", id: "alpha" });
  });
  it("round-trips ids that need escaping", () => {
    const r = { name: "domain", id: "a b", node: null, card: "c/1?x" } as const;
    expect(parseHash(hrefFor(r))).toEqual(r);
  });
  it("a card link wins over a node link", () => {
    expect(hrefFor({ name: "domain", id: "a", node: "n", card: "c" })).toBe("#/d/a/c/c");
  });
});
