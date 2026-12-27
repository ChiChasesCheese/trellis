import { cleanup, render, screen } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import type { TNode } from "../../../tree";
import { Commands } from "../../kernel/commands";
import { KernelCtx } from "../../kernel/hooks";
import { Journal } from "../../kernel/journal";
import { fixtureLoader } from "../../../testkit";
import { Ready } from "../talk/Ready";
import { Under } from "./Under";

afterEach(cleanup);
it("a sheet edge for each card left, and no more than a dozen", () => {
  const edges = (left: number) => render(<Under left={Array.from({ length: left }, () => null)} />).container.querySelectorAll("i").length;
  expect([0, 1, 4, 40].map(edges)).toEqual([0, 1, 4, 12]);
});

describe("before a rehearsal", () => {
  const node = { id: "n", title: "日志", summary: "" } as unknown as TNode;
  const show = (missed: string[] | null) =>
    render(
      <KernelCtx.Provider value={{ loader: fixtureLoader(), commands: new Commands(), journal: new Journal(null), lang: "zh", toast: () => {} }}>
        <Ready node={node} lang="zh" count={5} each={40_000} reading={5} last={missed && { node: "n", domain: "k", at: 1, ms: 125_000, asked: ["a", "b"], missed }} nameOf={(id) => (id === "a" ? "怎么回放？" : null)} onStart={() => {}} />
      </KernelCtx.Provider>,
    );
  it("says its minutes are for speaking, and the pace of one answer", () => {
    show(null);
    expect(screen.getByText(/开口讲一遍大约 3 分钟（读一遍是 5 分钟）/)).toBeTruthy();
    expect([...document.querySelectorAll(".talk-parts small")].map((x) => x.textContent)).toEqual(["到 0:06", "到 0:30", "到 0:40"]);
    expect(document.querySelector(".talk-last")).toBeNull();
  });
  it("shows where the last one stuck, leaving out a card that is gone", () => {
    show(["a", "gone"]);
    expect(document.querySelector(".talk-last h2")!.textContent).toContain("2 处");
    expect([...document.querySelectorAll(".talk-last li")].map((x) => x.textContent)).toEqual(["怎么回放？"]);
  });
});
