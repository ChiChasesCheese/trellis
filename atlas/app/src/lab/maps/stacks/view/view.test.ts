import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { domains, lay, read } from "../testkit";
import { layTable } from "../table/table";
import { footprint, SHEET } from "../table/measure";
import { Drive } from "../drive";
import { boxOf, bring, clampCamera, dragBy, fit, FOV, planeAt, poseOf, project, reveal, zoomAt, type Camera } from "./camera";
import { flight } from "./flight";
import { overlaps, placeLabels, type LabelInput } from "./labels";
import { riseOf } from "./optics";
import { pick } from "./pick";
import { cardBox, planTray, pullOut, scrollTo } from "./tray";
import { walk } from "./walk";

const v = { w: 1440, h: 850 };
const cams: Camera[] = [{ x: 40, z: 30, ppu: 5 }, { x: 12, z: 44, ppu: 20 }, { x: 70, z: 9, ppu: 90 }];
const near = (a: { x: number; y: number }, b: { x: number; y: number }, eps = 0.01) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(eps);

describe("the camera", () => {
  it("puts a point where three.js puts it", () => {
    for (const c of cams) {
      const p = poseOf(c, v);
      const cam = new PerspectiveCamera((FOV * 180) / Math.PI, v.w / v.h, 1, 1e5);
      cam.position.set(c.x, p.dist * p.cos, c.z + p.dist * p.sin);
      cam.lookAt(c.x, 0, c.z);
      cam.updateMatrixWorld();
      const at = new Vector3(c.x + 3, 0.7, c.z - 2).project(cam);
      near(project(c, v, c.x + 3, 0.7, c.z - 2), { x: ((at.x + 1) / 2) * v.w, y: ((1 - at.y) / 2) * v.h });
    }
  });
  it("finds the table point under a pixel, at any height", () => {
    for (const c of cams)
      for (const y of [0, 1.3]) {
        const at = planeAt(c, v, 200, 700, y);
        near(project(c, v, at.x, y, at.z), { x: 200, y: 700 });
      }
  });
  it("keeps the point under the pointer when it zooms, and under the finger when it drags", () => {
    const at = { x: 300, y: 200 };
    const g = planeAt(cams[1]!, v, at.x, at.y);
    near(project(zoomAt(cams[1]!, v, at, 77), v, g.x, 0, g.z), at);
    near(project(dragBy(cams[1]!, v, at, { x: 900, y: 610 }), v, g.x, 0, g.z), { x: 900, y: 610 }, 6);
    near(project(bring(cams[1]!, v, 5, 6, at), v, 5, 0, 6), at, 6);
  });
  it("fits a rectangle inside the room it is given", () => {
    const room = { x: 16, y: 16, w: 1408, h: 760 };
    const r = { x: 10, z: 20, w: 60, d: 33 };
    const b = boxOf(fit(v, r, room, 150), v, r);
    expect(b.x >= 15 && b.y >= 13 && b.x + b.w <= 1425 && b.y + b.h <= 779).toBe(true);
    expect(Math.max(b.w / room.w, b.h / room.h)).toBeGreaterThan(0.95);
  });
  it("does not move for what is in sight already, and moves just enough otherwise", () => {
    const room = { x: 24, y: 24, w: 900, h: 800 };
    const c = cams[1]!;
    expect(reveal(c, v, { x: c.x - 5, z: c.z, w: 2, d: 1 }, room)).toBe(c);
    const r = { x: c.x + 20, z: c.z, w: 2, d: 1 };
    const b = boxOf(reveal(c, v, r, room), v, r);
    expect(b.x + b.w).toBeCloseTo(924, 0);
  });
  it("stays over the table", () => {
    expect(clampCamera({ x: -50, z: 999, ppu: 1 }, { min: 3, max: 150, bounds: { x: 0, z: 0, w: 100, d: 80 } })).toEqual({ x: 0, z: 80, ppu: 3 });
  });
});

describe("a flight", () => {
  const f = flight(cams[1]!, { x: 180, z: 90, ppu: 40 }, v);
  it("starts here, ends there, and rises on the way", () => {
    expect(f.at(0)).toEqual(cams[1]);
    expect(f.at(1)).toEqual({ x: 180, z: 90, ppu: 40 });
    near({ x: f.at(1e-6).x, y: f.at(1e-6).z }, { x: 12, y: 44 }, 0.1);
    near({ x: f.at(0.9999).x, y: f.at(0.9999).z }, { x: 180, y: 90 }, 0.1);
    expect(Math.min(...[0.1, 0.2, 0.3, 0.4, 0.5].map((t) => f.at(t).ppu))).toBeLessThan(20);
    expect(f.ms).toBeLessThanOrEqual(300);
  });
  it("is finite for a zoom in place and for no move at all", () => {
    for (const to of [{ ...cams[1]!, ppu: 60 }, cams[1]!]) for (const t of [0.01, 0.5, 0.99]) expect(Object.values(flight(cams[1]!, to, v).at(t)).every(Number.isFinite)).toBe(true);
  });
});

describe("pointing", () => {
  const t = lay();
  it("hits the stack whose top sheet is under the pointer, for every stack", () => {
    for (const s of t.subjects)
      s.layout!.stacks.forEach((k, i) => {
        const c = { x: k.x, z: k.z, ppu: 50 };
        const hit = pick(t, c, v, project(c, v, k.x, riseOf(k.cards, 50), k.z))!;
        expect([hit.subject.id, hit.stack]).toEqual([s.id, i]);
      });
  });
  it("hits a name as the part it names, and bare mat as the subject", () => {
    const s = t.subjects[1]!;
    const x = s.layout!.sections[0]!;
    const c = { x: x.x, z: x.z, ppu: 50 };
    expect(pick(t, c, v, project(c, v, x.x + 1, 0, x.z + 0.2))!.part!.id).toBe(x.id);
    const bare = pick(t, c, v, project(c, v, s.rect.x + 0.3, 0, s.rect.z + 0.3))!;
    expect([bare.subject.id, bare.stack, bare.part]).toEqual([s.id, -1, null]);
  });
  it("walks by position", () => {
    const grid = [[0, 0], [2, 0], [4, 0], [0, 2], [2, 2]].map(([x, z]) => ({ x: x!, z: z! }));
    expect([walk(grid, 0, "right"), walk(grid, 1, "down"), walk(grid, 4, "up"), walk(grid, 0, "left"), walk(grid, 9, "up"), walk([], 0, "up")]).toEqual([1, 4, 1, -1, 0, -1]);
  });
});

describe("names", () => {
  const table = lay();
  const put = (more: Partial<LabelInput>) => placeLabels({ table, camera: cams[0]!, view: v, open: null, point: null, taken: [], lifted: [], front: more.open ?? null, lean: more.open ? 1 : 0, inner: more.open ?? null, parts: 1, faces: 1, beside: v, stops: [], flown: [], ...more });
  const s = table.subjects[0]!;
  const views = [5, 12, 26, 48, 90].map((ppu) => ({ x: s.rect.x + s.rect.w / 2, z: s.rect.z + s.rect.d / 2, ppu }));
  it("never lie on one another, or under the controls", () => {
    const taken = [{ x: 0, y: 700, w: 400, h: 60 }];
    for (const camera of views)
      for (const open of [null, s.id]) {
        const out = put({ camera, open, taken, point: { subject: s.id, stack: 4 } });
        expect(out.length).toBeGreaterThan(0);
        out.forEach((a, i) => out.slice(i + 1).forEach((b) => expect(overlaps(a, b), `${a.key} ${b.key}`).toBe(false)));
        for (const a of out) if (a.kind !== "chip" && a.kind !== "face") expect(overlaps(a, taken[0]!), a.key).toBe(false);
      }
  });
  it("names every subject from afar", () => {
    const camera = fit(v, table.bounds, { x: 16, y: 16, w: 1408, h: 780 }, 150);
    expect(put({ camera }).filter((l) => l.kind === "subject")).toHaveLength(table.subjects.length);
  });
  it.each([[1440, 849, 1], [1100, 709, 1], [390, 780, 0.3]])("keeps the subjects' names off the paper at %i x %i, and in place when the stacks arrive", (w, h, aspect) => {
    const view = { w, h };
    const laid = layTable(domains, read, aspect);
    const [full, bare] = [laid, { ...laid, subjects: laid.subjects.map((s) => ({ ...s, layout: null })) }].map((t) => {
      const d = new Drive(() => {});
      d.setGround(t);
      d.setView(view);
      return { t, c: d.camera, out: placeLabels({ table: t, camera: d.camera, view, inner: null, parts: 1, faces: 1, beside: view, stops: [], flown: [], open: null, front: null, lean: 0, point: null, taken: [], lifted: [] }) };
    });
    expect(full!.out.map((l) => [l.key, l.x, l.y])).toEqual(bare!.out.map((l) => [l.key, l.x, l.y]));
    for (const s of full!.t.subjects)
      for (const k of s.layout!.stacks) for (const l of full!.out) expect(overlaps(boxOf(full!.c, view, footprint(k), riseOf(k.cards, full!.c.ppu)), l, -2), `${l.text} ${k.id}`).toBe(false);
  });
  it("keeps a part's name at the edge while the part is still in sight", () => {
    const x = s.layout!.sections.find((x) => x.d > 4)!;
    const out = put({ camera: { x: x.x + 2, z: x.z + 8, ppu: 90 }, open: s.id });
    expect(out.filter((l) => l.pinned).map((l) => l.y)).toContain(10);
  });
  it("writes on sheets when it is told to, wholly and not by zoom", () => {
    const faces = (more: Partial<LabelInput>) => put({ camera: views[3]!, open: s.id, ...more }).filter((l) => l.kind === "face");
    expect(faces({ faces: 0 })).toHaveLength(0);
    expect(faces({}).length).toBeGreaterThan(5);
    expect(faces({}).every((l) => l.alpha === 1)).toBe(true);
    expect(faces({ open: null, inner: s.id }).length).toBeGreaterThan(5);
  });
  it("marks the stops of a route at their stacks, from afar and close by", () => {
    const stops = s.layout!.stacks.slice(0, 2).map((k, i) => ({ subject: s.id, stack: k.id, n: i + 1, done: i === 0 }));
    for (const camera of [fit(v, table.bounds, { x: 16, y: 16, w: 1408, h: 780 }, 150), { ...views[3]!, x: s.rect.x + 5, z: s.rect.z + 3 }])
      expect(put({ camera, stops }).filter((l) => l.kind === "stop").map((l) => [l.text, l.aside])).toContainEqual(["1", true]);
  });
});

describe("a subject opened", () => {
  it.each([[1440, 849], [1920, 1029], [1280, 669], [1100, 709]])("names every part in sight at %i x %i, and no name lies on paper", (w, h) => {
    const table = lay();
    const view = { w, h };
    for (const s of table.subjects) {
      const d = new Drive(() => {});
      d.setGround(table);
      d.setView(view);
      d.setOpen(s.id, true);
      const c = d.camera;
      const out = placeLabels({ table, camera: c, view, parts: 1, faces: 1, beside: view, stops: [], flown: [], inner: s.id, open: s.id, front: s.id, lean: 1, point: null, taken: [], lifted: [] });
      for (const x of s.layout!.sections) {
        const b = boxOf(c, view, x);
        if (x.named && b.x > 0 && b.y > 0 && b.x + 60 < w && b.y + 40 < h) expect(out.some((l) => l.key === `s:${x.id}` || l.pinned), `${s.id} ${x.id}`).toBe(true);
      }
      const stacks = s.layout!.stacks.map((k) => boxOf(c, view, { x: k.x - SHEET.w / 2, z: k.z - SHEET.d / 2, w: SHEET.w, d: SHEET.d }, riseOf(k.cards, c.ppu)));
      for (const l of out) if (l.kind === "section" || l.kind === "band") expect(stacks.some((b) => overlaps(b, l, -2)), `${s.id} ${l.text}`).toBe(false);
    }
  });
});

describe("the tray", () => {
  const names = (n: number) => Array.from({ length: n }, (_, i) => `第 ${i} 张卡，名字有一点长，要两行才写得下，后面还有`);
  it.each([[1440, 850, 17], [1440, 850, 1], [390, 730, 17], [320, 480, 5]])("fits %i x %i with %i cards", (w, h, n) => {
    const p = planTray({ w, h }, 96, names(n), w < 720);
    expect(p.tray.x >= 0 && p.tray.y >= 0 && p.tray.x + p.tray.w <= w && p.tray.y + p.tray.h <= h).toBe(true);
    expect(p.strips).toHaveLength(n);
    if (w < 720) for (const s of p.strips) expect(s.h).toBeGreaterThanOrEqual(44);
    const end = cardBox(p, n - 1, scrollTo(p, n - 1, 0));
    expect(end.y + end.h).toBeLessThanOrEqual(p.list.y + p.list.h + 1);
  });
  it("pulls a card out over its own strip, inside the list, wherever it lies", () => {
    const p = planTray({ w: 1440, h: 850 }, 96, names(17), false);
    for (let i = 0; i < 16; i++) {
      const scroll = scrollTo(p, i, 0);
      const { box, from, to } = pullOut(p, i, scroll, 6)!;
      const own = cardBox(p, i, scroll).y;
      expect(from <= i && i <= to && box.y <= own && box.y + box.h >= own + p.strips[i]!.h - 1).toBe(true);
      expect(box.y >= p.list.y - 1 && box.y + box.h <= p.list.y + p.list.h + 1, String(i)).toBe(true);
    }
  });
  it("holds a stack without cards", () => expect(planTray(v, 90, [], false).content).toBe(0));
});
