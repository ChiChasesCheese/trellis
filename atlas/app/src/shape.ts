// The type of every contract field the page reads, mirroring trellis/atlas_schema/. A document may come from anyone
// (`?data=`), and several numbers and strings end up in HTML: a field that is present with another type is refused
// before anything draws. Unknown fields pass, and an absent field is shown as unknown (the schema major covers it).

/** A spec returns the path of the first field that does not fit (relative to the value), or null. */
export type Spec = (v: unknown) => string | null;

const is = (ok: (v: unknown) => boolean): Spec => (v) => (ok(v) ? null : "");
export const str = is((v) => typeof v === "string");
export const num = is((v) => typeof v === "number" && Number.isFinite(v));
export const bool = is((v) => typeof v === "boolean");
export const orNull = (s: Spec): Spec => (v) => (v === null ? null : s(v));

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

export const list = (item: Spec): Spec => (v) => {
  if (!Array.isArray(v)) return "";
  for (let i = 0; i < v.length; i++) {
    const bad = item(v[i]);
    if (bad !== null) return `[${i}]${bad}`;
  }
  return null;
};

export const record = (value: Spec): Spec => (v) => {
  if (!isRecord(v)) return "";
  for (const [k, x] of Object.entries(v)) {
    const bad = value(x);
    if (bad !== null) return `.${k}${bad}`;
  }
  return null;
};

export const object = (fields: Record<string, Spec>): Spec => (v) => {
  if (!isRecord(v)) return "";
  for (const [k, spec] of Object.entries(fields)) {
    if (v[k] === undefined) continue;
    const bad = spec(v[k]);
    if (bad !== null) return `.${k}${bad}`;
  }
  return null;
};

const tuple = (...items: Spec[]): Spec => (v) => {
  if (!Array.isArray(v) || v.length !== items.length) return "";
  for (let i = 0; i < items.length; i++) {
    const bad = items[i]!(v[i]);
    if (bad !== null) return `[${i}]${bad}`;
  }
  return null;
};

const strings = list(str);
const count = orNull(num);
const tallies = { cards: num, studied: count, reach: count, level: count, hold: count };

const node = object({
  ...tallies,
  id: str, parent: orNull(str), title: str, summary: str, core: bool, requires: strings, depth: num, order: num,
  leaf: bool, flags: strings, readings: list(object({ title: str, url: str })), seen: orNull(strings),
  judged: count, due: count, bearing: count, ready: orNull(bool), sealed_by: orNull(strings), required_by: orNull(strings),
});

export const SHAPES: Record<string, Spec> = {
  site: object({
    title: str, lang: str, expand_depth: num, sort: str, show_next: bool, tagline: str, glossary: record(str),
    generated_at: str, snapshot_date: orNull(str), thresholds: record(num), definitions: record(str), schemas: record(num),
  }),
  index: object({
    generated_at: str, snapshot_date: orNull(str), reach_definition: str,
    domains: list(object({
      ...tallies,
      id: str, title: str, lang: str, nodes: num, leaves: num, weak: strings, uncovered: strings,
      due: count, weak_count: count, ready_count: count, sealed_count: count, uncovered_count: count,
    })),
  }),
  domain: object({
    ...tallies,
    id: str, title: str, lang: str, weak: strings, uncovered: strings, snapshot_date: orNull(str), nodes: list(node),
    next: orNull(object({
      weak: list(object({ id: str, hold: count, judged: num, bearing: num, urgency: num })),
      ready: list(object({ id: str, core: bool })),
      sealed: num, uncovered: num,
    })),
    card_files: record(str), card_where: orNull(str), card_find: orNull(str),
    due: count, weak_count: count, ready_count: count, sealed_count: count, uncovered_count: count,
  }),
  daily: object({ date: orNull(str), daily: record(num) }),
  card: object({ id: str, node: str, type: str, step: count, label: str, q: str, a: str, tags: strings }),
  "card-find": object({ cards: list(tuple(str, str, str)) }),
  "card-where": object({ cards: record(str) }),
};
