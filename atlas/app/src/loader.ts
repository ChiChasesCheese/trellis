import { DEFAULT_SITE, type CardLine, type DailyDoc, type DomainDoc, type IndexDoc, type Site } from "./contract";

/** The schema majors this build reads. A different major is refused with a message, never half-rendered. */
export const SUPPORTED: Record<string, number> = { index: 1, domain: 1, card: 1, daily: 1, site: 1 };

export class SchemaError extends Error {}
export class HttpError extends Error {
  constructor(public status: number, url: string) {
    super(`${url} 返回 ${status}`);
  }
}

export interface DataSource {
  base: string;
  external: boolean;
}

/** `?data=` is honoured; a different origin is flagged so the page can say it is showing someone else's data. */
export function resolveSource(search: string, here: string): DataSource {
  const raw = new URLSearchParams(search).get("data");
  const home = new URL(here);
  let url: URL;
  try {
    url = new URL(raw ? (raw.endsWith("/") ? raw : raw + "/") : "./atlas-data/", home);
  } catch {
    url = new URL("./atlas-data/", home);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") url = new URL("./atlas-data/", home);
  return { base: url.href, external: url.origin !== home.origin };
}

export function checkSchema(doc: { schema?: unknown }, kind: string, url: string): void {
  const m = /^trellis\.([a-z]+)\/(\d+)$/.exec(String(doc.schema ?? ""));
  if (!m || m[1] !== kind) throw new SchemaError(`${url} 不是 trellis.${kind} 数据。`);
  const want = SUPPORTED[kind];
  if (Number(m[2]) !== want)
    throw new SchemaError(`${url} 的版本是 ${doc.schema}，这个页面只读 trellis.${kind}/${want}。请换用匹配的页面版本。`);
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
  cards(id: string): Promise<CardLine[]>;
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
        const permanent = e instanceof SchemaError || (e instanceof HttpError && e.status >= 400 && e.status < 500);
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
    const doc = (await get(path, (r) => r.json())) as T;
    checkSchema(doc, kind, path);
    return doc;
  };

  return {
    source,
    site: () =>
      once("site", async () => {
        try {
          const s = await json<Site>("site.json", "site");
          return { ...DEFAULT_SITE, ...s };
        } catch (e) {
          // older export: no site.json yet (a static host may answer 404 or its fallback page)
          if ((e instanceof HttpError && e.status === 404) || e instanceof SyntaxError) return DEFAULT_SITE;
          throw e;
        }
      }),
    index: () => once("index", () => json<IndexDoc>("index.json", "index")),
    daily: () => once("daily", () => json<DailyDoc>("daily.json", "daily")),
    domain: (id) => once("d:" + id, () => json<DomainDoc>(`d/${encodeURIComponent(id)}.json`, "domain")),
    cards: (id) =>
      once("c:" + id, async () => {
        const text = (await get(`d/${encodeURIComponent(id)}/cards.jsonl`, (r) => r.text())) as string;
        const lines = text.split("\n").filter((l) => l.trim());
        const cards = lines.map((l) => JSON.parse(l) as CardLine);
        for (const c of cards.slice(0, 1)) checkSchema(c, "card", `d/${id}/cards.jsonl`);
        return cards;
      }),
  };
}
