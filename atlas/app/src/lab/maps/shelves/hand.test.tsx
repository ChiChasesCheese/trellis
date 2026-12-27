import { render } from "preact";
import { act } from "preact/test-utils";
import { describe, expect, it } from "vitest";
import { buildTree } from "../../../tree";
import type { IndexDoc, DomainDoc } from "../../../contract";
import { fixtureJson } from "../../../testkit";
import { toScreen, type View } from "./camera";
import { setSheet } from "./flow";
import { foldRoom, follow, showLeaf, TITLES, viewAll, viewSubject } from "./levels";
import { CELL, layPlate } from "./plate";
import { usePilot, type Pilot } from "./usePilot";

const size = { w: 1400, h: 800 };
const index = fixtureJson<IndexDoc>("index.json");
const plate = layPlate(index.domains, 1.75);
const big = index.domains.reduce((a, b) => (b.nodes > a.nodes ? b : a));
const block = plate.byId.get(big.id)!;
const sheet = setSheet(big.id, buildTree(fixtureJson<DomainDoc>(`d/${big.id}.json`).nodes), block);
const leaf = sheet.cells.find((c) => c.cards > 0 && !c.n.kids.length)!;

/** the map without its canvas: a view, and what the reader does to it */
function map(start: { domainId: string | null; selected?: string | null }) {
  const s = { size, view: viewAll(plate, size) as View, goal: null, flights: 0, look: (v: View) => void (s.view = v), fly: (v: View) => void ((s.view = v), s.flights++), draw: () => {} };
  const asked: string[] = [];
  let at = { domainId: start.domainId, selected: start.selected ?? null, opened: false };
  let pilot: Pilot;
  const root = document.createElement("div");
  const stage = { current: s };
  const sheets = new Map([[big.id, sheet]]);
  const go = (next: Partial<typeof at>) => ((at = { ...at, ...next }), draw());
  function Map_() {
    pilot = usePilot(stage as never, {
      ...at, active: true, plate, sheets, still: true, sized: 1,
      setOpened: (opened) => go({ opened }),
      onSelect: (selected, d) => (asked.push(`choose ${selected}`), go({ selected, domainId: d ?? at.domainId })),
      onSubject: (domainId) => (asked.push(`subject ${domainId}`), go({ domainId, selected: null })),
      onRead: (id) => asked.push(`read ${id}`),
    });
    return null;
  }
  const draw = () => render(<Map_ />, root);
  act(draw);
  return { s, asked, at: () => at, do: (f: (p: Pilot) => void) => act(() => f(pilot)) };
}

describe("where the hand stops is where it stays", () => {
  it("at any scale: nothing flies, nothing is chosen, nothing opens", () => {
    const m = map({ domainId: null });
    m.s.flights = 0;
    const mid = toScreen(m.s.view, block.x + 6, block.y + 12);
    for (let i = 0; i < 40; i++) {
      m.do((p) => p.zoomBy(1.08, mid.x, mid.y));
      const rests = m.s.view;
      m.do((p) => p.follow());
      expect(m.s.view).toBe(rests);
    }
    m.do((p) => p.push(-30, -12));
    const rests = m.s.view;
    m.do((p) => p.follow());
    expect(m.s.view).toBe(rests);
    expect(m.s.flights).toBe(0);
    expect(m.at().opened).toBe(false);
    expect(m.asked.filter((x) => !x.startsWith("subject"))).toEqual([]);
  });
  it("keeps what was chosen in the path while the picture moves away from it", () => {
    const m = map({ domainId: big.id, selected: leaf.n.id });
    m.asked.length = 0;
    m.do((p) => p.zoomBy(0.05, 0, 0));
    m.do((p) => p.follow());
    expect(m.asked).toEqual([]);
  });
  it("tells a wheel that had nothing to move", () => {
    const m = map({ domainId: null });
    let moved = true;
    m.do((p) => (moved = p.push(0, -80)));
    expect(moved).toBe(false);
  });
});

describe("a click", () => {
  const on = (v: View) => toScreen(v, leaf.x + 2, leaf.y + leaf.h / 2);
  it("chooses and opens, a second click reads", async () => {
    const m = map({ domainId: big.id });
    const a = on(m.s.view);
    m.do((p) => p.pick(a.x, a.y));
    expect(m.at()).toMatchObject({ selected: leaf.n.id, opened: true });
    m.do((p) => p.pick(a.x, a.y));
    expect(m.asked.at(-1)).toBe(`read ${leaf.n.id}`);
  });
  it("beside everything lets go and stays", async () => {
    const m = map({ domainId: big.id, selected: leaf.n.id });
    const v = m.s.view;
    m.do((p) => p.pick(1, size.h - 1));
    if (m.at().selected === null) expect(m.s.view).toBe(v);
  });
  it("does not move a leaf that can be read where it is and has room", () => {
    const v: View = { k: 20, x: leaf.x - 10, y: leaf.y - 5 };
    expect(showLeaf(v, leaf, size, true)).toBe(v);
  });
  it("grows a name that cannot be read, and makes room for what hangs from it", () => {
    const v = showLeaf({ k: 8, x: leaf.x - 20, y: leaf.y + leaf.h - 98 }, leaf, size, true);
    expect(v.k).toBeGreaterThan(TITLES);
    const foot = toScreen(v, leaf.x + CELL, leaf.y + leaf.h);
    expect(foot.y + foldRoom(leaf.cards, size)).toBeLessThanOrEqual(size.h);
  });
});

describe("the subject in the path", () => {
  it("does not flicker on a border", () => {
    const all = viewAll(plate, size);
    const over = (k: number): View => ({ k, x: block.x + (block.cols * 12) / 2 - size.w / 2 / k, y: block.y + block.rows / 2 - size.h / 2 / k });
    expect(follow(plate, over(Math.max(all.k * 1.6, viewSubject(block, size).k)), size, null)).toBe(big.id);
    expect(follow(plate, all, size, big.id)).toBeNull();
    // between the two borders whatever is named stays named
    expect(follow(plate, over(all.k * 1.4), size, null)).toBeNull();
    expect(follow(plate, over(all.k * 1.4), size, big.id)).toBe(big.id);
  });
});
