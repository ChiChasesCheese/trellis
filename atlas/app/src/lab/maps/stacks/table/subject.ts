// Lays one subject out inside the rectangle the table gives it: sections flow left to right on shelves, in teaching order.
import { BAND_PX, guttersOf, headOf, nameSpan, reachOf, SECTION_PX, SMALLER, widthFor, type Gutters } from "./gutters";
import { BAND_GAP, CELL, PAD, SECTION_GAP, type Rect } from "./measure";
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
  /** false when the name before it already says it */
  named: boolean;
  /** depth of the strip its name has to itself, before its first row */
  strip: number;
  /** the tallest stack of each row of its shelf, in cards: a name stays above them all, and names on a shelf line up */
  tops: readonly number[];
}
export interface PlacedBand extends Rect {
  id: string;
  title: string;
  deep: boolean;
  /** depth and width its name has to itself, at the head of its first shelf */
  strip: number;
  room: number;
  /** where that name starts: later shelves of the band may begin further left */
  from: number;
  tops: readonly number[];
}
export interface SubjectLayout {
  stacks: PlacedStack[];
  sections: PlacedSection[];
  bands: PlacedBand[];
  /** depth used; more than the rectangle's when it did not fit */
  used: number;
  /** depth of its own name's strip, and how far down the last row ends */
  head: number;
  bottom: number;
  /** shown smaller than this, in pixels per unit, some names lose their room */
  least: number;
}

interface Entry {
  band: number;
  section: Section;
  /** the first section of a deep band */
  opens: boolean;
  /** table width its name needs */
  name: number;
  /** width before its stacks, for the name of the band it opens */
  lead: number;
  /** it is called what the section before it is called, and the name is not written twice */
  again: boolean;
}
type Item = Entry & { x: number; cols: number; w: number };
interface Shelf {
  z: number;
  d: number;
  tops: number[];
  strip: number;
  items: Item[];
}

/** One run of sections that may share shelves, at `base` rows each. */
function run(items: Entry[], width: number, base: number, g: Gutters): { shelves: Shelf[]; used: number } {
  const most = Math.max(1, Math.floor(width / CELL.w + 1e-6));
  const shelves: Shelf[] = [];
  let cur: Shelf | null = null;
  let x = 0;
  for (const e of items) {
    const { stacks } = e.section;
    const cols = Math.min(most, Math.max(Math.ceil(stacks.length / base), Math.min(stacks.length, Math.floor(e.name / CELL.w + 0.3))));
    const w = Math.min(width, e.lead + Math.max(cols * CELL.w, e.name));
    if (cur && e.opens && x > 0) x += BAND_GAP;
    if (!cur || x + w > width + 1e-6) {
      shelves.push((cur = { z: 0, d: 0, tops: [], strip: 0, items: [] }));
      x = 0;
    }
    cur.items.push({ ...e, x, cols, w });
    for (let k = 0; k < stacks.length; k++) {
      const row = Math.floor(k / cols);
      cur.tops[row] = Math.max(cur.tops[row] ?? 0, stacks[k]!.cards);
    }
    x += w + SECTION_GAP;
  }
  let used = 0;
  for (const s of shelves) {
    s.strip = g.line + reachOf(s.tops, g.ppu * SMALLER);
    used += s.d = s.strip + s.tops.length * CELL.d;
  }
  return { shelves, used };
}

/** Bands share shelves with their neighbours; one long enough to fill lines of its own starts on a fresh one. Each run
 * takes the number of rows that wastes the least depth. */
function shelve(bands: Band[], width: number, g: Gutters): { shelves: Shelf[]; used: number } {
  const runs: Entry[][] = [];
  let mix: Entry[] | null = null;
  bands.forEach((b, band) => {
    const items = b.sections.map((section, i): Entry => {
      const opens = b.deep && i === 0;
      // the band's own cards stand under its name; else the name stands before its first section
      const own = b.deep && section.id === b.id;
      const again = i > 0 && b.sections[i - 1]!.title === section.title;
      const wide = widthFor(b.title, BAND_PX, g) + 4 / g.ppu;
      return { band, section, opens, again, name: own ? wide : again ? 0 : widthFor(section.title, SECTION_PX, g), lead: opens && !own ? wide + SECTION_GAP : 0 };
    });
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
    let best = run(items, width, 1, g);
    for (let base = 2; base <= 9; base++) {
      const next = run(items, width, base, g);
      if (next.used < best.used - 1e-6) best = next;
    }
    for (const s of best.shelves) ((s.z = z), (z += s.d), shelves.push(s));
  }
  return { shelves, used: z };
}

/** A shelf that is nearly full is spread to the edge of the mat, between its sections. */
function gapOf(shelf: Shelf, width: number): number {
  const last = shelf.items[shelf.items.length - 1];
  const spare = last ? width - last.x - last.w : 0;
  return shelf.items.length > 1 && spare < width * 0.3 ? spare / (shelf.items.length - 1) : 0;
}

/** The tallest stack that stands right below the subject's name. */
function underName(shelf: Shelf | undefined, span: number): number {
  let most = 0;
  for (const { x, lead, cols, section } of shelf?.items ?? []) section.stacks.slice(0, cols).forEach((s, k) => x + lead + k * CELL.w < span && (most = Math.max(most, s.cards)));
  return most;
}

export function layoutSubject(bands: Band[], rect: Rect, phone = false, title = ""): SubjectLayout {
  const g = guttersOf(rect, phone);
  const width = rect.w - PAD * 2;
  const { shelves, used } = shelve(bands, width, g);
  const top = headOf(shelves[0]?.strip ?? 0, underName(shelves[0], nameSpan(title, phone)), phone);
  // depth to spare goes between the shelves, so what lies on a mat fills it
  const air = shelves.length ? Math.max(0, Math.min(2, (rect.d - top - PAD - used) / shelves.length)) : 0;
  const out: SubjectLayout = { stacks: [], sections: [], bands: bands.map((b) => ({ id: b.id, title: b.title, deep: b.deep, x: 0, z: 0, w: 0, d: 0, strip: g.line, room: 0, from: 0, tops: [] })), used: used + top + PAD, head: top, bottom: 0, least: phone ? g.ppu : g.ppu * SMALLER };
  shelves.forEach((shelf, i) => {
    const head = rect.z + top + shelf.z + i * air;
    const spread = gapOf(shelf, width);
    shelf.items.forEach(({ band, section, opens, x, w, cols, lead, again }, nth) => {
      const at = out.sections.length;
      const from = out.stacks.length;
      const start = rect.x + PAD + x + nth * spread;
      const left = start + lead;
      const n = section.stacks.length;
      section.stacks.forEach((s, k) => {
        out.stacks.push({ ...s, section: at, front: k + cols < n ? from + k + cols : -1, x: left + ((k % cols) + 0.5) * CELL.w, z: head + shelf.strip + (Math.floor(k / cols) + 0.5) * CELL.d });
      });
      const b = bands[band]!;
      const d = shelf.strip + Math.ceil(n / cols) * CELL.d;
      out.sections.push({ id: section.id, title: section.title, band, named: (!b.deep || section.id !== b.id) && !again, x: left, z: head, w: w - lead, d, strip: shelf.strip, tops: shelf.tops });
      const placed = out.bands[band]!;
      if (opens) Object.assign(placed, { strip: shelf.strip, room: lead ? lead - SECTION_GAP : w, from: start, tops: shelf.tops });
      grow(placed, { x: start, z: head, w, d });
    });
  });
  out.bottom = Math.max(0, ...out.sections.map((s) => s.z + s.d - rect.z)) + PAD * 0.6;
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
