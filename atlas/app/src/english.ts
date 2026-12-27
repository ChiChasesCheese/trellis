// The content in English (ADR 0021): a loader that lays the translations over what another loader reads. Everything above it
// asks for a subject or a card as before and need not know. What has no translation comes through as it is.
import type { CardLine } from "./contract";
import type { Loader } from "./loader";

interface Subject {
  title: string;
  /** every name in it is English */
  named: boolean;
  branches: string[];
}
interface Names {
  names: Record<string, [title: string, summary: string]>;
  labels: Record<string, string>;
}
type Line = Pick<CardLine, "id" | "label" | "q" | "a">;

/** The language to begin with: the site's, unless the reader's browser asks for no Chinese at all. */
export const preferred = (site: string, asked: readonly string[]): "zh" | "en" =>
  site === "en" || (asked.length > 0 && !asked.some((l) => /^zh\b/i.test(l))) ? "en" : "zh";

const HAN = /[\u3400-\u9fff]/g;
/** The language a text is in, whatever its subject says: for a card not translated yet among those that are. */
export const tongue = (text: string, said: string): string => (said === "en" && (text.match(HAN)?.length ?? 0) > text.length * 0.12 ? "zh" : said);

export function english(loader: Loader, doFetch: (url: string) => Promise<Response> = (url) => fetch(url)): Loader {
  const kept = new Map<string, Promise<unknown>>();
  /** a translation that cannot be read is no reason to show nothing: the original stands in, and is asked for again later */
  const read = <T>(path: string, parse: (text: string) => T, none: T): Promise<T> => {
    let p = kept.get(path) as Promise<T> | undefined;
    if (!p) {
      p = doFetch(new URL(`en/${path}`, loader.source.base).href)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
        .then(parse)
        .catch(() => (kept.delete(path), none));
      kept.set(path, p);
    }
    return p;
  };
  const there = async (id: string): Promise<Subject | undefined> => {
    if (!(await loader.site()).translations?.includes("en")) return undefined;
    return (await read<Record<string, Subject>>("index.json", (t) => (JSON.parse(t) as { domains: Record<string, Subject> }).domains, {}))[id];
  };
  const wordsOf = (id: string) => read<Names>(`${encodeURIComponent(id)}.json`, (t) => JSON.parse(t) as Names, { names: {}, labels: {} });

  return {
    ...loader,
    index: async () => {
      const doc = await loader.index();
      const domains = await Promise.all(
        doc.domains.map(async (d) => {
          const s = await there(d.id);
          return s ? { ...d, title: s.title, lang: s.named ? "en" : d.lang } : d;
        }),
      );
      return { ...doc, domains };
    },
    domain: async (id) => {
      const [doc, s] = await Promise.all([loader.domain(id), there(id)]);
      if (!s) return doc;
      const { names } = await wordsOf(id);
      const nodes = doc.nodes.map((n) => (names[n.id] ? { ...n, title: names[n.id]![0], summary: names[n.id]![1] } : n));
      return { ...doc, title: s.title, lang: s.named ? "en" : doc.lang, nodes };
    },
    cards: async (id, branch, files) => {
      const [cards, s] = await Promise.all([loader.cards(id, branch, files), there(id)]);
      const want = s?.branches.filter((b) => !branch || b === branch) ?? [];
      const parts = await Promise.all(
        want.map((b) => read<Line[]>(`${encodeURIComponent(id)}/${encodeURIComponent(b)}.jsonl`, (t) => t.split("\n").filter(Boolean).map((l) => JSON.parse(l) as Line), [])),
      );
      const by = new Map(parts.flat().map((c) => [c.id, c]));
      return by.size ? cards.map((c) => ({ ...c, ...by.get(c.id) })) : cards;
    },
    find: async (path) => {
      const list = await loader.find(path);
      const id = decodeURIComponent(/^d\/([^/]+)\//.exec(path)?.[1] ?? "");
      if (!(await there(id))) return list;
      const { labels } = await wordsOf(id);
      return list.map(([card, node, label]) => [card, node, labels[card] ?? label]);
    },
  };
}
