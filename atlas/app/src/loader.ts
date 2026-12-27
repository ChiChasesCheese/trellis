import { DEFAULT_SITE, type CardFind, type CardLine, type DailyDoc, type DomainDoc, type IndexDoc, type Site } from "./contract";
import { fill, getStrings, type Strings } from "./strings";
import { glossCard, glossDomain, glossFind } from "./gloss";
import { SHAPES } from "./shape";

/** The schema majors this build reads. A different major is refused with a message, never half-rendered. */
export const SUPPORTED: Record<string, number> = { index: 1, domain: 1, card: 1, "card-where": 1, "card-find": 1, daily: 1, site: 1 };

const zh = getStrings("zh");

/** Errors keep their parts so the page can word them in the site's language (`describeError`); `message` is zh. */
export class SchemaError extends Error {
  constructor(public url: string, public kind: string, public schema?: string, public want?: number) {
    super(schema === undefined ? fill(zh.errNotSchema, { url, kind }) : fill(zh.errMajor, { url, kind, schema, want: want ?? "" }));
  }
}
/** A document with the right schema id that lacks a field every reader needs, or has one of another type (`wrong`). */
export class ShapeError extends Error {
  constructor(public url: string, public field: string, public wrong = false) {
    super(fill(wrong ? zh.errType : zh.errShape, { url, field }));
  }
}

// the fields without which nothing can be drawn, per kind; everything else may be missing and is shown as unknown
const NEEDS: Record<string, string[]> = {
  index: ["domains"],
  domain: ["nodes"],
  daily: ["daily"],
  "card-find": ["cards"],
  "card-where": ["cards"],
};

/** `at` names the document within the file (a line of a `.jsonl`). */
export function checkShape(doc: unknown, kind: string, url: string, at = ""): void {
  for (const field of NEEDS[kind] ?? []) {
    if ((doc as Record<string, unknown>)[field] == null) throw new ShapeError(url, field);
  }
  const bad = SHAPES[kind]?.(doc);
  if (bad != null) throw new ShapeError(url, (at + bad).replace(/^\./, ""), true);
}

export class HttpError extends Error {
  constructor(public status: number, public url: string) {
    super(fill(zh.errHttp, { url, status }));
  }
}
/** A static host answered with its page (wrong content type, or a fallback page) instead of the JSON. Never retried. */
export class NotJsonError extends Error {
  constructor(public url: string) {
    super(fill(zh.errNotJson, { url }));
  }
}

export function describeError(e: Error, t: Strings): string {
  if (e instanceof HttpError) return fill(t.errHttp, { url: e.url, status: e.status });
  if (e instanceof NotJsonError) return fill(t.errNotJson, { url: e.url });
  if (e instanceof ShapeError) return fill(e.wrong ? t.errType : t.errShape, { url: e.url, field: e.field });
  if (e instanceof SchemaError)
    return e.schema === undefined
      ? fill(t.errNotSchema, { url: e.url, kind: e.kind })
      : fill(t.errMajor, { url: e.url, kind: e.kind, schema: e.schema, want: e.want ?? "" });
  return e.message;
}

export interface DataSource {
  base: string;
  external: boolean;
}

/** A page built without the content-security policy (translate.html says so in its head) reads its own origin only. */
const sameOriginOnly = (): boolean => typeof document !== "undefined" && !!document.querySelector('meta[name="atlas-data-origin"][content="same"]');

/** `?data=` is honoured; a different origin is flagged so the page can say it is showing someone else's data, or
 * dropped where only same-origin data is allowed. */
export function resolveSource(search: string, here: string, ownOnly = sameOriginOnly()): DataSource {
  const raw = new URLSearchParams(search).get("data");
  const home = new URL(here);
  let url: URL;
  try {
    url = new URL(raw ? (raw.endsWith("/") ? raw : raw + "/") : "./atlas-data/", home);
  } catch {
    url = new URL("./atlas-data/", home);
  }
  if ((url.protocol !== "http:" && url.protocol !== "https:") || (ownOnly && url.origin !== home.origin)) url = new URL("./atlas-data/", home);
  return { base: url.href, external: url.origin !== home.origin };
}

export function checkSchema(doc: { schema?: unknown }, kind: string, url: string): void {
  const m = /^trellis\.([a-z-]+)\/(\d+)$/.exec(String(doc.schema ?? ""));
  if (!m || m[1] !== kind) throw new SchemaError(url, kind);
  const want = SUPPORTED[kind];
  if (Number(m[2]) !== want) throw new SchemaError(url, kind, String(doc.schema), want);
}

export interface LoaderOptions {
  fetchImpl?: typeof fetch;
  retries?: number;
  delayMs?: number;
}

export interface Loader {
  source: DataSource;
  site(): Promise<Site>;
  index(): Promise<IndexDoc>;
  daily(): Promise<DailyDoc>;
  domain(id: string): Promise<DomainDoc>;
  /** One branch's cards when the domain doc lists a file for it (`files`, from `card_files`), else the whole domain. */
  cards(id: string, branch?: string | null, files?: Record<string, string>): Promise<CardLine[]>;
  /** card id -> top-level branch, from the domain doc's `card_where` file */
  where(path: string): Promise<Record<string, string>>;
  /** every card's id, node and label, from the domain doc's `card_find` file */
  find(path: string): Promise<CardFind[]>;
}

export function createLoader(source: DataSource, opts: LoaderOptions = {}): Loader {
  const doFetch = opts.fetchImpl ?? ((...a: Parameters<typeof fetch>) => fetch(...a));
  const retries = opts.retries ?? 2;
  const delay = opts.delayMs ?? 300;
  const cache = new Map<string, Promise<unknown>>();

  async function get(path: string, parse: (r: Response) => Promise<unknown>): Promise<unknown> {
    const url = new URL(path, source.base).href;
    for (let attempt = 0; ; attempt++) {
      try {
        const res = await doFetch(url);
        if (!res.ok) throw new HttpError(res.status, url);
        return await parse(res);
      } catch (e) {
        const permanent = e instanceof SchemaError || e instanceof ShapeError || e instanceof NotJsonError || (e instanceof HttpError && e.status >= 400 && e.status < 500);
        if (permanent || attempt >= retries) throw e;
        await new Promise((r) => setTimeout(r, delay * (attempt + 1)));
      }
    }
  }
  // A failed request is forgotten, so the retry button asks again.
  const once = <T>(key: string, run: () => Promise<T>): Promise<T> => {
    let p = cache.get(key) as Promise<T> | undefined;
    if (!p) {
      p = run();
      cache.set(key, p);
      p.catch(() => cache.delete(key));
    }
    return p;
  };
  const json = async <T extends { schema?: unknown }>(path: string, kind: string): Promise<T> => {
    const text = (await get(path, async (r) => {
      const body = await r.text();
      if (/html/i.test(r.headers.get("content-type") ?? "") || body.trimStart().startsWith("<")) throw new NotJsonError(path);
      return body;
    })) as string;
    const doc = JSON.parse(text) as T;
    checkSchema(doc, kind, path);
    checkShape(doc, kind, path);
    return doc;
  };

  const loader: Loader = {
    source,
    site: () =>
      once("site", async () => {
        try {
          const s = await json<Site>("site.json", "site");
          return { ...DEFAULT_SITE, ...s };
        } catch (e) {
          // older export: no site.json yet. A host that answers with a web page instead is an error, not a default.
          if (e instanceof HttpError && e.status === 404) return DEFAULT_SITE;
          throw e;
        }
      }),
    index: () => once("index", () => json<IndexDoc>("index.json", "index")),
    daily: () => once("daily", () => json<DailyDoc>("daily.json", "daily")),
    domain: (id) => once("d:" + id, async () => glossDomain(await json<DomainDoc>(`d/${encodeURIComponent(id)}.json`, "domain"))),
    cards: (id, branch, files) => {
      const listed = branch ? files?.[branch] : undefined;
      const split = !!listed;
      const path = listed ? listed.split("/").map(encodeURIComponent).join("/") : `d/${encodeURIComponent(id)}/cards.jsonl`;
      const load = once("c:" + path, async () => {
        const text = (await get(path, (r) => r.text())) as string;
        if (text.trimStart().startsWith("<")) throw new NotJsonError(path);
        const cards = text.split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as CardLine);
        for (const c of cards.slice(0, 1)) checkSchema(c, "card", path);
        cards.forEach((c, i) => checkShape(c, "card", path, `[${i}]`));
        return cards.map(glossCard);
      });
      // a branch file the index promised but the host lacks: the whole domain file still answers
      return split ? load.catch((e) => (e instanceof HttpError ? loader.cards(id) : Promise.reject(e))) : load;
    },
    find: (path) =>
      once("f:" + path, async () => (await json<{ schema?: unknown; cards: CardFind[] }>(path.split("/").map(encodeURIComponent).join("/"), "card-find")).cards.map(glossFind)),
    where: (path) =>
      once("w:" + path, async () => (await json<{ schema?: unknown; cards: Record<string, string> }>(path.split("/").map(encodeURIComponent).join("/"), "card-where")).cards),
  };
  return loader;
}
