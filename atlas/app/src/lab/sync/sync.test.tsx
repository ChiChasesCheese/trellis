import { fireEvent, render, screen } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Commands } from "../kernel/commands";
import { KernelCtx, type Kernel } from "../kernel/hooks";
import { EMPTY_LOG, Journal, parseLog, type Log } from "../kernel/journal";
import { carried, carry, handed, isHome, take, waiting } from "./marks";
import { Sync } from "./Sync";

const log = (x: Partial<Log>): Log => ({ ...EMPTY_LOG, ...x });
const tries: Log["tries"] = { b: { g: 3, at: 20 }, a: { g: 1, at: 10 }, c: { g: 2, at: 30 } };

describe("marks waiting for Anki", () => {
  it("are those not handed over, oldest first; marking again waits again", () => {
    expect(waiting(log({ tries, sent: { b: 20 } })).map((m) => m.id)).toEqual(["a", "c"]);
    expect(waiting(log({ tries, sent: { a: 10, b: 19, c: 30 } })).map((m) => m.id)).toEqual(["b"]);
  });
  it("travel in a link and join the journal there, the later mark winning", () => {
    const marks = waiting(log({ tries }));
    const link = carry(marks);
    const hash = link.slice(link.indexOf("#"));
    expect(carried(hash)).toEqual(marks);
    const there = take(carried(hash)!)(log({ tries: { a: { g: 3, at: 99 } } }));
    expect(there.tries).toEqual({ ...tries, a: { g: 3, at: 99 } });
  });
  it("a damaged link brings nothing and is still recognised as one", () => {
    expect(carried("#/sync/%%%")).toEqual([]);
    expect(carried("#/sync/" + btoa('[["x",9,1],[1,2,3],["ok",2,5]]'))).toEqual([{ id: "ok", g: 2, at: 5 }]);
    expect(carried("#/map/kafka")).toBeNull();
  });
  it("only what is done counts as handed over, and it survives a reload", () => {
    const done = { ...log({ tries }), ...handed(waiting(log({ tries })), (id) => id !== "a")(log({ tries })) };
    expect(waiting(parseLog(JSON.stringify(done))).map((m) => m.id)).toEqual(["a"]);
  });
  it("knows its own machine", () => expect([isHome("127.0.0.1"), isHome("localhost"), isHome("x.github.io")]).toEqual([true, true, false]));
});

describe("the panel", () => {
  const asked: [string, unknown][] = [];
  let answers: Record<string, unknown>;
  beforeEach(() => {
    localStorage.clear();
    asked.length = 0;
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      asked.push([url, init?.body ? JSON.parse(String(init.body)) : null]);
      const a = answers[url];
      return new Response(JSON.stringify(a ?? {}), { status: a ? 200 : 503, headers: { "Content-Type": "application/json" } });
    });
  });
  afterEach(() => vi.unstubAllGlobals());
  const open = () => {
    const journal = new Journal();
    journal.set(() => ({ tries }));
    const kernel = { loader: null, commands: new Commands(), journal, lang: "zh", toast: () => undefined } as unknown as Kernel;
    render(<KernelCtx.Provider value={kernel}><Sync setLayer={() => undefined} /></KernelCtx.Provider>);
    return journal;
  };
  const row = (id: string, skip: string | null = null, fresh = false) => ({ id, g: 3, skip, new: fresh });

  it("writes only after the reader has seen it and pressed", async () => {
    answers = { "/api/anki": { bridge: 1, anki: true }, "/api/anki/preview": { rows: [row("a"), row("b", null, true), row("c", "today")] }, "/api/anki/apply": { rows: [row("a"), row("b", null, true), row("c", "today")], written: ["a"], failed: [], sent: true } };
    const journal = open();
    const go = await screen.findByRole("button", { name: "写进 Anki，2 张" });
    expect(screen.getByText("1 张：今天在 Anki 里已经复习过")).toBeTruthy();
    expect(asked.map(([u]) => u)).toEqual(["/api/anki", "/api/anki/preview"]);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(go.textContent).toBe("写进 Anki，1 张");
    fireEvent.click(go);
    await screen.findByText("写好了，1 张。");
    expect((asked.at(-1)![1] as { new: boolean }).new).toBe(false);
    // the new card was left out by choice: it keeps waiting; the one Anki had today does not
    expect(waiting(journal.get()).map((m) => m.id)).toEqual(["b"]);
  });
  it("keeps everything when Anki refuses", async () => {
    answers = { "/api/anki": { bridge: 1, anki: true }, "/api/anki/preview": { rows: [row("a")] } };
    const journal = open();
    fireEvent.click(await screen.findByRole("button", { name: "写进 Anki，1 张" }));
    await screen.findByRole("alert");
    expect(waiting(journal.get())).toHaveLength(3);
  });
  it("says so when Anki is closed, and when this page has no way to it", async () => {
    answers = { "/api/anki": { bridge: 1, anki: false } };
    open();
    await screen.findByRole("button", { name: "打开 Anki" });
  });
  it("without the local server it names the command", async () => {
    answers = {};
    open();
    await screen.findByText("uv run trellis atlas-serve");
  });
});
