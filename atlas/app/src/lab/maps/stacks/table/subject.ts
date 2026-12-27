// Lays one subject out inside the rectangle the table gives it: sections flow left to right on shelves, in teaching order.
import { BAND_GAP, BAND_HEAD, CELL, HEAD, PAD, SECTION_GAP, SUBJECT_HEAD, type Rect } from "./measure";
import type { Band, Section, Stack } from "./sections";

export interface PlacedStack extends Stack {
  /** centre of the sheet, on the table */
  x: number;
  z: number;
  section: number;
  /** the stack right in front of this one, or -1: it can hide the lower edge of this one */
  front: number;
}
export interface PlacedSection extends Rect {
  id: string;
  title: string;
  band: number;
  /** false when the band's name, right above, already says it */
  named: boolean;
}
export interface PlacedBand extends Rect {
  id: string;
  title: string;
  deep: boolean;
}
export interface SubjectLayout {
  stacks: PlacedStack[];
  sections: PlacedSection[];
  bands: PlacedBand[];
  /** depth used; more than the rectangle's when it did not fit */
  used: number;
  /** width used, and how far down the last row ends */
  span: number;
  bottom: number;
}

interface Shelf {
  z: number;
  d: number;
  rows: number;
  /** a deep band begins on this shelf: its name needs a line above the sections' names */
  opens: boolean;
  items: Item[];
}
interface Entry {
  band: number;
  section: Section;
  /** the first section of a deep band */
  opens: boolean;
}
type Item = Entry & { x: number; cols: number };

/** One run of sections that may share shelves, at `base` rows each. */
function run(items: Entry[], width: number, base: number): { shelves: Shelf[]; used: number } {
  const most = Math.max(1, Math.floor(width / CELL.w + 1e-6));
  const shelves: Shelf[] = [];
  let cur: Shelf | null = null;
  let x = 0;
  for (const { band, section, opens } of items) {
    const cols = Math.min(most, Math.ceil(section.stacks.length / base));
    const w = cols * CELL.w;
    if (cur && opens && x > 0) x += BAND_GAP;
    if (!cur || x + w > width + 1e-6) {
      shelves.push((cur = { z: 0, d: 0, rows: 0, opens: false, items: [] }));
      x = 0;
    }
    cur.items.push({ band, section, opens, x, cols });
    cur.opens ||= opens;
    cur.rows = Math.max(cur.rows, Math.ceil(section.stacks.length / cols));
    x += w + SECTION_GAP;
  }
  let used = 0;
  for (const s of shelves) used += s.d = (s.opens ? BAND_HEAD : 0) + HEAD + s.rows * CELL.d;
  return { shelves, used };
}

/** Bands share shelves with their neighbours; one long enough to fill lines of its own starts on a fresh one. Each run
 * takes the number of rows that wastes the least depth. */
function shelve(bands: Band[], width: number): { shelves: Shelf[]; used: number } {
  const runs: Entry[][] = [];
  let mix: Entry[] | null = null;
  bands.forEach((b, band) => {
    const items = b.sections.map((section, i) => ({ band, section, opens: b.deep && i === 0 }));
    const line = b.sections.reduce((a, s) => a + Math.ceil(s.stacks.length / 3) * CELL.w + SECTION_GAP, 0);
    if (b.deep && line > width) {
      runs.push(items);
      mix = null;
    } else if (mix) mix.push(...items);
    else runs.push((mix = items));
  });
  const shelves: Shelf[] = [];
  let z = 0;
  for (const items of runs) {
    let best = run(items, width, 1);
    for (let base = 2; base <= 9; base++) {
      const next = run(items, width, base);
      if (next.used < best.used - 1e-6) best = next;
    }
    for (const s of best.shelves) ((s.z = z), (z += s.d), shelves.push(s));
  }
  return { shelves, used: z };
}

export function layoutSubject(bands: Band[], rect: Rect): SubjectLayout {
  const most = rect.w - PAD * 2;
  const room = rect.d - SUBJECT_HEAD - PAD;
  // of the widths that fit the mat, the one that can be shown largest on a landscape screen (or, on a tall mat, upright)
  const lean = rect.w > rect.d * 0.95 ? 1.55 : 0.45;
  let best = shelve(bands, most);
  const span = (x: { shelves: Shelf[]; used: number }) => Math.max(...x.shelves.map((s) => Math.max(...s.items.map((i) => i.x + i.cols * CELL.w))), CELL.w);
  const cost = (x: { shelves: Shelf[]; used: number }) => Math.max(span(x), (x.used + SUBJECT_HEAD * 0.75) * lean);
  for (let width = most - CELL.w; width > most * 0.55; width -= CELL.w) {
    const next = shelve(bands, width);
    if (next.used <= room && cost(next) < cost(best) - 1e-6) best = next;
  }
  // room to spare goes between the shelves, up to a limit, so a subject fills its mat evenly
  const air = best.shelves.length ? Math.max(0, Math.min(1.1, ((room - best.used) / best.shelves.length) * 0.5)) : 0;
  const out: SubjectLayout = { stacks: [], sections: [], bands: bands.map((b) => ({ id: b.id, title: b.title, deep: b.deep, x: 0, z: 0, w: 0, d: 0 })), used: best.used + SUBJECT_HEAD + PAD, span: span(best) + PAD * 2, bottom: 0 };
  best.shelves.forEach((shelf, i) => {
    const top = rect.z + SUBJECT_HEAD + shelf.z + i * air;
    const head = top + (shelf.opens ? BAND_HEAD : 0);
    for (const { band, section, opens, x, cols } of shelf.items) {
      const at = out.sections.length;
      const from = out.stacks.length;
      const left = rect.x + PAD + x;
      const n = section.stacks.length;
      section.stacks.forEach((s, k) => {
        out.stacks.push({ ...s, section: at, front: k + cols < n ? from + k + cols : -1, x: left + ((k % cols) + 0.5) * CELL.w, z: head + HEAD + (Math.floor(k / cols) + 0.5) * CELL.d });
      });
      const d = HEAD + Math.ceil(n / cols) * CELL.d;
      out.sections.push({ id: section.id, title: section.title, band, named: !bands[band]!.deep || section.id !== bands[band]!.id, x: left, z: head, w: cols * CELL.w, d });
      grow(out.bands[band]!, { x: left, z: bands[band]!.deep && opens ? top : head, w: cols * CELL.w, d: d + (opens ? head - top : 0) });
    }
  });
  out.bottom = Math.max(0, ...out.sections.map((s) => s.z + s.d)) - rect.z + PAD * 0.5;
  return out;
}

/** Widens `r` (empty at first) to hold `more`. */
function grow(r: Rect, more: Rect): void {
  if (!r.w) return void Object.assign(r, more);
  const right = Math.max(r.x + r.w, more.x + more.w);
  const end = Math.max(r.z + r.d, more.z + more.d);
  r.x = Math.min(r.x, more.x);
  r.z = Math.min(r.z, more.z);
  r.w = right - r.x;
  r.d = end - r.z;
}
