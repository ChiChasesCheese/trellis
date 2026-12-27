// Types mirror trellis/atlas_schema/*.schema.json and research/atlas/CONTRACT.md.
// Fields CONTRACT.md adds are optional until the backend ships them.

/** a sentence the owner wrote, per interface language */
export interface Localized {
  zh?: string;
  en?: string;
}

export interface SiteLink {
  /** "source" is also shown in the header, on every route */
  kind?: "source";
  label: Localized;
  url: string;
}

export interface Site {
  schema?: string;
  title: string;
  lang: string;
  /** languages the content is also in, whole or in part (`<lang>/index.json` says how much) */
  translations?: string[];
  expand_depth: number;
  /** "skeleton" is the export's name for the skeleton order; the page maps it to `order`. */
  sort: SortKey | "skeleton";
  show_next: boolean;
  /** one muted sentence under the overview total, written by the owner (optional; absent when there is none) */
  tagline?: string;
  /** who made the site, what is technically interesting about it, where to look further (all optional) */
  author?: { name: string; url?: string };
  about?: Localized;
  links?: SiteLink[];
  /** source term -> its English, for terms a machine translation gets wrong; used on Google's translation proxy */
  glossary?: Record<string, string>;
  generated_at?: string;
  snapshot_date?: string | null;
  thresholds?: { mature_days: number; weak_below: number; seals_at: number; min_seen: number };
  definitions?: Partial<Record<"reach" | "hold" | "weak" | "ready" | "sealed", string>>;
  schemas?: Record<string, number>;
}

export type SortKey = "studied" | "reach" | "cards" | "leaves" | "order" | "hold" | "weak" | "ready";

export interface Reading {
  title: string;
  url?: string;
}

export type Flag = "weak" | "uncovered" | "sealed" | "settling";

export interface NodeDoc {
  id: string;
  parent: string | null;
  title: string;
  summary: string;
  core: boolean;
  requires: string[];
  depth: number;
  order: number;
  leaf?: boolean;
  cards: number;
  studied: number | null;
  reach: number | null;
  level: number | null;
  hold: number | null;
  flags: string[];
  readings: Reading[];
  /** the node's own cards studied by the Snapshot's date; null or absent when the Snapshot does not say (ADR 0017) */
  seen?: string[] | null;
  judged?: number | null;
  due?: number | null;
  bearing?: number | null;
  ready?: boolean | null;
  sealed_by?: string[] | null;
  required_by?: string[] | null;
}

export interface NextDoc {
  weak: { id: string; hold: number | null; judged: number; bearing: number; urgency: number }[];
  ready: { id: string; core: boolean }[];
  sealed: number;
  uncovered: number;
}

export interface DomainDoc {
  schema: string;
  id: string;
  title: string;
  lang: string;
  cards: number;
  studied?: number | null;
  reach?: number | null;
  level?: number | null;
  hold?: number | null;
  weak?: string[];
  ready_count?: number | null;
  uncovered?: string[];
  snapshot_date: string | null;
  nodes: NodeDoc[];
  next?: NextDoc | null;
  /** top-level branch id -> path of that branch's cards, relative to the data folder; every card is also in `cards.jsonl` */
  card_files?: Record<string, string>;
  /** path of the card id -> branch map, so a link to one card reads that card's branch file only */
  card_where?: string | null;
  /** path of [card id, node id, label] for every card: what search reads before any card file */
  card_find?: string | null;
}

/** one entry of find.json */
export type CardFind = [id: string, node: string, label: string];

export interface IndexDomain {
  id: string;
  title: string;
  lang: string;
  nodes: number;
  leaves: number;
  cards: number;
  studied: number | null;
  reach: number | null;
  level: number | null;
  hold: number | null;
  weak: string[];
  uncovered: string[];
  due?: number | null;
  weak_count?: number | null;
  ready_count?: number | null;
  sealed_count?: number | null;
  uncovered_count?: number | null;
}

export interface IndexDoc {
  schema: string;
  generated_at: string;
  snapshot_date: string | null;
  reach_definition: string;
  domains: IndexDomain[];
}

export interface DailyDoc {
  schema: string;
  date: string | null;
  daily: Record<string, number>;
}

export interface CardLine {
  schema: string;
  id: string;
  node: string;
  type: "qa" | "cloze";
  step: number | null;
  /** the card's short name, written by the export (older exports lack it: the app derives one) */
  label?: string;
  q: string;
  a: string;
  tags: string[];
}

export const normalizeSort = (s: Site["sort"]): SortKey => (s === "skeleton" ? "order" : s);

export const DEFAULT_SITE: Site = {
  title: "Trellis",
  lang: "zh",
  expand_depth: 2,
  sort: "studied",
  show_next: true,
};

export type Lang = "zh" | "en";

export interface Profile {
  about: string | null;
  author: { name: string; href: string | null } | null;
  links: { label: string; href: string; source: boolean }[];
}

const record = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const word = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const localized = (v: unknown, lang: Lang): string | null => word(record(v)[lang]) ?? word(record(v)[lang === "zh" ? "en" : "zh"]);

/** an absolute http(s) address, else null: `javascript:`, `data:` and relative addresses never become a link */
const webUrl = (v: unknown): string | null => {
  try {
    const u = new URL(String(word(v)));
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
};

/** The owner's words from site.json, checked here because `?data=` can point at anyone's file: wrong types are dropped,
 * only http(s) links are kept, and external data gets text but no link at all. */
export function readProfile(site: Site, lang: Lang, external: boolean): Profile {
  const href = (v: unknown) => (external ? null : webUrl(v));
  const name = word(record(site.author).name);
  return {
    about: localized(site.about, lang),
    author: name ? { name, href: href(record(site.author).url) } : null,
    links: (Array.isArray(site.links) ? site.links : []).flatMap((l: unknown) => {
      const label = localized(record(l).label, lang);
      const url = href(record(l).url);
      return label && url ? [{ label, href: url, source: record(l).kind === "source" }] : [];
    }),
  };
}
