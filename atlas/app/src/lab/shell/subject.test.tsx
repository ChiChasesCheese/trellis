import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { IndexDoc } from "../../contract";
import { fixtureJson } from "../../testkit";
import { KernelCtx } from "../kernel/hooks";
import { Journal } from "../kernel/journal";
import type { Atlas } from "../kernel/protocol";
import { nameParts, Subject } from "./Subject";

const index = fixtureJson<IndexDoc>("index.json");
const atlas = { index, lang: "zh" } as Atlas;
const [first, second] = index.domains;
beforeEach(() => {
  location.hash = "";
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
});
afterEach(cleanup);
const kernel = { journal: new Journal(null), lang: "zh" } as unknown as Parameters<typeof KernelCtx.Provider>[0]["value"];
const open = () => (render(<KernelCtx.Provider value={kernel}><Subject atlas={atlas} id={first!.id} world={null} /></KernelCtx.Provider>), fireEvent.click(screen.getByRole("button")), screen.getByRole("dialog"));

it("a title is a name and what it is about", () => {
  expect(nameParts("人性与决策：经得起重做的心理学")).toEqual(["人性与决策", "经得起重做的心理学"]);
  expect(nameParts("低层设计（LLD）")).toEqual(["低层设计", "LLD"]);
  expect(nameParts("Kafka")).toEqual(["Kafka", ""]);
});
it("opens on its field; typing narrows it, Enter goes to the first", async () => {
  const box = open();
  expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  expect(box.querySelectorAll("a")).toHaveLength(index.domains.length);
  fireEvent.input(document.activeElement!, { target: { value: second!.id } });
  expect(box.querySelectorAll("a").length).toBeLessThan(index.domains.length);
  fireEvent.keyDown(document.activeElement!, { key: "Enter" });
  await waitFor(() => expect(location.hash).toContain(second!.id));
});
it("arrows walk the list and stay in it; Escape gives the focus back", () => {
  let heard = 0;
  const count = () => heard++;
  addEventListener("keydown", count);
  const box = open();
  fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
  expect(document.activeElement).toBe(box.querySelector("a"));
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  removeEventListener("keydown", count);
  expect(heard).toBe(0);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("button"));
});
