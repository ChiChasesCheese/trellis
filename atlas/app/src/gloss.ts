// On Google's translation proxy, terms the machine translation gets wrong in these subjects (site.json `glossary`:
// 副本 -> replica, not "dungeon") are written in English before the proxy translates the page. Longest term first; the
// author's own English after a term ("副本（replica）") wins; text inside code is left alone. Off the proxy: no-op.
import type { CardFind, CardLine, DomainDoc } from "./contract";

let map = new Map<string, string>();
let bare: RegExp | null = null;
let glossed: RegExp | null = null;

const quote = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function setGlossary(g?: Record<string, string> | null): void {
  map = new Map(Object.entries(g ?? {}).filter(([k, v]) => k && v));
  if (!map.size) {
    bare = glossed = null;
    return;
  }
  const alt = [...map.keys()].sort((a, b) => b.length - a.length).map(quote).join("|");
  bare = new RegExp(alt, "g");
  glossed = new RegExp(`(?:${alt})[（(]\\s*([A-Za-z][^（）()\\n]{0,60}?)\\s*[）)]`, "g");
}

const WORDY = /[\p{L}\p{N}]/u;

/** `en` in place of the match at `at..end` of `s`, with a space on a side where it would touch another word. */
const fit = (s: string, at: number, end: number, en: string) =>
  (at > 0 && WORDY.test(s[at - 1]!) ? " " : "") + en + (end < s.length && WORDY.test(s[end]!) ? " " : "");

/** Plain text (a title, a label). */
export function gloss(s: string): string {
  if (!bare || !s) return s;
  const once = s.replace(glossed!, (m, en: string, at: number, all: string) => fit(all, at, at + m.length, en.trim()));
  return once.replace(bare, (m, at: number, all: string) => fit(all, at, at + m.length, map.get(m)!));
}

const CODE = /(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]*`)/;

/** Markdown (a card's front or back): code fences and inline code stay as written. */
export function glossMd(md: string): string {
  if (!bare || !md) return md;
  return md
    .split(CODE)
    .map((part, i) => (i % 2 ? part : gloss(part)))
    .join("");
}

export const glossDomain = (d: DomainDoc): DomainDoc =>
  bare
    ? {
        ...d,
        nodes: d.nodes.map((n) => ({
          ...n,
          title: gloss(n.title),
          summary: gloss(n.summary),
          readings: n.readings.map((r) => ({ ...r, title: gloss(r.title) })),
        })),
      }
    : d;

export const glossCard = (c: CardLine): CardLine =>
  bare ? { ...c, label: c.label ? gloss(c.label) : c.label, q: glossMd(c.q), a: glossMd(c.a) } : c;

export const glossFind = (f: CardFind): CardFind => (bare ? [f[0], f[1], gloss(f[2])] : f);
