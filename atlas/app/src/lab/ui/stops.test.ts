import { expect, it } from "vitest";
import { EMPTY_LOG, type Log } from "../kernel/journal";
import { stopKey, stopMarks, stopWords } from "./stops";

const at = Date.now() - 1000;
const stop = (node: string) => ({ domain: "k", node, title: node, lang: "zh" as const });
const log: Log = { ...EMPTY_LOG, route: { at, stops: [stop("a"), stop("b"), stop("c")] }, recent: [{ domain: "k", node: "a", title: "a", at: at + 1 }] };

it("marks the stops of the route under way: behind, next, ahead", () => {
  const m = stopMarks(log);
  expect(["a", "b", "c"].map((n) => m.get(stopKey("k", n)))).toEqual([{ n: 1, state: "open" }, { n: 2, state: "next" }, { n: 3, state: "ahead" }]);
  expect(stopWords(m.get("k/b")!, "en")).toBe("Stop 2 of the route, next");
  expect(stopMarks(EMPTY_LOG).size).toBe(0);
});
