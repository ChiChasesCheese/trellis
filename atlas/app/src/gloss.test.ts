import { afterEach, describe, expect, it } from "vitest";
import { gloss, glossMd, setGlossary } from "./gloss";

const G = { 副本: "replica", 同步副本集合: "in-sync replica set", 限流: "rate limiting", 熔断: "circuit breaking", 熔断器: "circuit breaker" };

describe("gloss (terms handed to the translation proxy in English)", () => {
  afterEach(() => setGlossary(null));

  it("does nothing without a glossary (off the proxy)", () => {
    expect(gloss("副本与限流")).toBe("副本与限流");
  });

  it("writes the terms in English, longest first, with a space only where a word would touch", () => {
    setGlossary(G);
    expect(gloss("同步副本集合（ISR）")).toBe("ISR");
    expect(gloss("副本、首领/追随者")).toBe("replica、首领/追随者");
    expect(gloss("熔断器与限流")).toBe("circuit breaker 与 rate limiting");
    expect(gloss("加熔断")).toBe("加 circuit breaking");
    expect(gloss("每个副本都")).toBe("每个 replica 都");
  });

  it("keeps the author's own English after a term", () => {
    setGlossary(G);
    expect(gloss("副本（follower copy）落后")).toBe("follower copy 落后");
  });

  it("leaves code as written and keeps Markdown indentation", () => {
    setGlossary(G);
    const md = "- 副本\n  - 限流：`副本数 = 3`\n\n```python\nreplicas = 3  # 副本\n```\n";
    expect(glossMd(md)).toBe("- replica\n  - rate limiting：`副本数 = 3`\n\n```python\nreplicas = 3  # 副本\n```\n");
  });
});
