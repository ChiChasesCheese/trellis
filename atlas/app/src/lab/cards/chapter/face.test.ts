import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { faceOf, fillIn, ownLabels, runs } from "./face";

const qa = (q: string, a = "A") => faceOf({ type: "qa", q, a });

describe("faceOf", () => {
  it("reads a title with labels after it", () => {
    const f = qa("**Attention · 直觉**｜先修 · 必会\n\n模型怎么决定？\n\n第二段");
    expect(f).toMatchObject({ title: "Attention · 直觉", labels: ["先修", "必会"], lead: null, ask: "模型怎么决定？\n\n第二段", answer: "A" });
  });
  it("reads labels written inside the bold run", () => {
    expect(qa("**SDD · 先写四个标题｜实践 · 必会**\n\n问题")).toMatchObject({ title: "SDD · 先写四个标题", labels: ["实践", "必会"] });
  });
  it("drops a path through a problem list", () => {
    expect(qa("**LC 704 二分查找**｜灵神题单 · 二分算法 › 二分查找 › 基础\n\n题").labels).toEqual(["灵神题单"]);
  });
  it("keeps a title that is all there is", () => {
    expect(qa("**这一组题怎么读**")).toMatchObject({ title: "这一组题怎么读", ask: "" });
  });
  it("does not take a bold opening of a sentence for a title", () => {
    expect(qa("**挑战。** 团队想做一个机器人。请设计它。")).toMatchObject({ title: null, lead: "**挑战。** 团队想做一个机器人。请设计它。", ask: "" });
  });
  it("cuts a bare question at the first list, table or code", () => {
    expect(qa("哪一关拒绝的？\n1. `401`\n2. `403`")).toMatchObject({ title: null, lead: "哪一关拒绝的？", ask: "1. `401`\n2. `403`" });
    expect(qa("```js\nx\n```\n输出什么？")).toMatchObject({ lead: null, ask: "```js\nx\n```\n输出什么？" });
  });
  it("survives nothing at all", () => {
    expect(qa("", "")).toMatchObject({ title: null, lead: null, ask: "", answer: "" });
  });
  it("turns a fill-in sentence into a question and its answer", () => {
    const f = faceOf({ type: "cloze", q: "先调 {{c1::`__set_name__`}}，再调 {{c2::钩子::提示}}。", a: "" });
    expect(f.lead).toBe("先调 ＿＿＿，再调 ＿＿＿。");
    expect(f.answer).toBe("先调 <mark>`__set_name__`</mark>，再调 <mark>钩子</mark>。");
  });
  it("puts bare words where the gap is inside a code span", () => {
    expect(fillIn("公式 `C + merge({{c1::L[B1]}}, x)` 里 {{c2::表头}}", true)).toBe("公式 `C + merge(L[B1], x)` 里 <mark>表头</mark>");
  });
});

it("labels that most of a leaf shares are not repeated on each card", () => {
  expect(ownLabels([qa("**a**｜写法 · 必会"), qa("**b**｜写法 · 必会"), qa("**c**｜写法 · 加分")])).toEqual([[], [], ["加分"]]);
  expect(ownLabels([qa("**a**｜写法")])).toEqual([["写法"]]);
});
it("splits code out of a title", () => {
  expect(runs("`map` 与 **x**")).toEqual([{ text: "map", code: true }, { text: " 与 x", code: false }]);
});
it("the copies in the other readers are the same file", () => {
  const read = (p: string) => readFileSync(resolve(process.cwd(), `src/lab/cards/${p}/face.ts`), "utf8");
  expect(read("focus")).toBe(read("chapter"));
  expect(read("talk")).toBe(read("chapter"));
});
