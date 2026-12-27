import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { EMPTY_LOG, type Log } from "../../kernel/journal";
import { marksSince, openedAt } from "./since";

const HOUR = 3600_000;
const now = 100 * HOUR;
const visit = (domain: string, node: string, at: number) => ({ domain, node, title: node, at });
const log = (recent: Log["recent"]): Log => ({ ...EMPTY_LOG, recent });

it("an opening begins after the last other leaf, also one of the same name in another subject, and not hours ago", () => {
  expect(openedAt(log([visit("k", "a", now), visit("k", "b", now - HOUR)]), "k", "a", now)).toBe(now - HOUR);
  expect(openedAt(log([visit("k", "a", now), visit("m", "a", now - HOUR)]), "k", "a", now)).toBe(now - HOUR);
  expect(openedAt(log([visit("k", "a", now)]), "k", "a", now)).toBe(now - 4 * HOUR);
});
it("only marks made since then count", () => {
  expect(marksSince(["a", "b", "c"], { a: { g: 1, at: 5 }, b: { g: 3, at: 10 }, x: { g: 2, at: 20 } }, 10)).toEqual({ b: 3 });
});
it("is one rule for every reader", () => {
  const of = (part: string) => readFileSync(resolve(process.cwd(), `src/lab/cards/${part}/since.ts`), "utf8");
  expect(of("chapter")).toBe(of("focus"));
});
