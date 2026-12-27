import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, describe, expect, it } from "vitest";
import { fixtureJson, fixtureLoader } from "../../testkit";
import type { DomainDoc, IndexDoc } from "../../contract";
import { buildTree } from "../../tree";
import { trailOf } from "../kernel/trail";
import { Shell } from "./Shell";

const id = fixtureJson<IndexDoc>("index.json").domains.find((d) => d.cards > 2)!.id;
const trail = trailOf(buildTree(fixtureJson<DomainDoc>(`d/${id}.json`).nodes));
const press = (key: string) => fireEvent.keyDown(document.body, { key });

beforeEach(() => {
  localStorage.clear();
  history.replaceState(null, "", "/lab.html?d=base");
});

describe("shell", () => {
  it("goes from home to a card and back by keyboard, the URL following", async () => {
    render(<Shell loader={fixtureLoader()} />);
    await screen.findByRole("heading", { level: 1 });
    location.hash = `#/map/${id}`;
    await screen.findByRole("button", { name: trail[0]!.title });
    press("j");
    await waitFor(() => expect(location.hash).toContain(encodeURIComponent(trail[0]!.id)));
    press("m");
    await waitFor(() => expect(location.hash).toMatch(/^#\/read\//));
    await waitFor(() => expect(document.querySelector(".single .ct")).toBeTruthy());
    expect(document.querySelector(".stage--map")!.hasAttribute("inert")).toBe(true);
    press("Escape");
    await waitFor(() => expect(location.hash).toBe(`#/map/${id}/${encodeURIComponent(trail[0]!.id)}`));
  });
  it("two quick Escapes close the panel and then leave the card", async () => {
    history.replaceState(null, "", `/lab.html?d=base#/read/${id}/${encodeURIComponent(trail[0]!.id)}`);
    render(<Shell loader={fixtureLoader()} />);
    await waitFor(() => expect(document.querySelector(".single .ct")).toBeTruthy());
    press("x");
    await screen.findByRole("complementary");
    press("Escape");
    await Promise.resolve();
    press("Escape");
    await waitFor(() => expect(location.hash).toMatch(/^#\/map\//));
  });
  it("says so when a link names a node that is not there", async () => {
    history.replaceState(null, "", `/lab.html?d=base#/read/${id}/no-such-node`);
    render(<Shell loader={fixtureLoader()} />);
    expect((await screen.findByRole("alert")).textContent).toBeTruthy();
  });
});
