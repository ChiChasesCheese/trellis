import { useEffect, useMemo, useState } from "preact/hooks";
import { DEFAULT_SITE, normalizeSort, readProfile, type IndexDomain, type Lang, type SortKey } from "./contract";
import { getStrings, rich, StringsCtx } from "./strings";
import { onProxy } from "./translate";
import { setGlossary } from "./gloss";
import { AppCtx, ThemeCtx } from "./context";
import { useAsync, useChosenLang, useRoute, useTheme } from "./hooks";
import type { Loader } from "./loader";
import { hrefFor, type Route } from "./router";
import { Header } from "./components/Header";
import { Overview } from "./components/Overview";
import { DomainPage } from "./components/DomainPage";
import { DomainMissing } from "./components/DomainMissing";
import { Rail } from "./components/Rail";
import { SkipLink } from "./components/SkipLink";
import { useArrivals } from "./arrival";
import { ErrorState, ExternalBanner, Skeleton } from "./components/States";
import "./styles/tokens.css";
import "./styles/base.css";
import "./components/Strip.css";
import "./App.css";

export function App({ loader }: { loader: Loader }) {
  const route = useRoute();
  const [theme, toggleTheme] = useTheme();
  const [chosenLang, chooseLang] = useChosenLang();
  const [boot, retry] = useAsync(async () => {
    const [site, index, daily] = await Promise.all([loader.site(), loader.index(), loader.daily()]);
    return { site, index, daily };
  }, [loader]);
  const [sort, setSort] = useState<SortKey | null>(null);
  const [query, setQuery] = useState("");
  const domainId = route.name === "overview" ? null : route.id;
  useEffect(() => setQuery(""), [domainId]);
  const { arrive, say, status } = useArrivals(boot.status === "ok" ? boot.data.site.title : null);
  useEffect(() => {
    if (boot.status === "ok" && route.name === "overview") arrive({ key: "overview", names: [] });
  }, [boot, route.name, arrive]);

  const ctx = useMemo(
    () => (boot.status === "ok" ? { loader, site: boot.data.site, external: loader.source.external } : null),
    [boot, loader],
  );
  useEffect(() => {
    if (boot.status !== "ok") return;
    // on Google's translation proxy, the terms it would get wrong are handed over in English (gloss.ts)
    if (onProxy(location.hostname)) setGlossary(boot.data.site.glossary);
    // <html lang> names the interface's language; on the proxy it stays the content's, which is what gets translated
    const l = onProxy(location.hostname) ? boot.data.site.lang : (chosenLang ?? boot.data.site.lang);
    document.documentElement.lang = l === "en" ? "en" : "zh-CN";
  }, [boot, chosenLang]);

  // one live region for the life of the page: a region that arrives with its words is not read out
  return (
    <>
      {page()}
      <p class="sr announce" role="status">
        {status}
      </p>
    </>
  );

  function page() {
    if (boot.status !== "ok" || !ctx)
      return (
        <StringsCtx.Provider value={getStrings(chosenLang ?? DEFAULT_SITE.lang)}>
          <Header theme={theme} onTheme={toggleTheme} />
          {boot.status === "error" ? <ErrorState error={boot.error} retry={retry} /> : <Skeleton />}
        </StringsCtx.Provider>
      );
    const { site, index, daily } = boot.data;
    // on Google's translation proxy the interface speaks English itself (better than a machine translation of it); the
    // content is the proxy's to translate
    const proxied = onProxy(location.hostname);
    const lang: Lang = proxied || (chosenLang ?? site.lang) === "en" ? "en" : "zh";
    const t = getStrings(lang);
    const source = readProfile(site, lang, loader.source.external).links.find((l) => l.source);
    const s = sort ?? normalizeSort(site.sort);
    const studied = index.domains.reduce((a, d) => a + (d.studied ?? 0), 0);
    const cards = index.domains.reduce((a, d) => a + d.cards, 0);
    // a link may name a domain the index does not list: nothing to search or skip to there
    const known = route.name !== "overview" && index.domains.some((d) => d.id === route.id);
    const searchable = known && route.name === "domain";
    return (
      <StringsCtx.Provider value={t}>
        <ThemeCtx.Provider value={theme}>
          <AppCtx.Provider value={ctx}>
            {searchable && <SkipLink href={hrefFor(route)} />}
            {loader.source.external && <ExternalBanner base={loader.source.base} />}
            {route.name !== "present" && (
              <Header title={site.title} lang={lang} onLang={proxied ? undefined : chooseLang} external={loader.source.external} source={source} theme={theme} onTheme={toggleTheme} query={searchable ? query : undefined} onQuery={searchable ? setQuery : undefined}>
                {route.name === "domain" && index.snapshot_date ? (
                  <>
                    {rich(t.summary, { studied: <b>{studied.toLocaleString("en-US")}</b>, cards: cards.toLocaleString("en-US"), date: index.snapshot_date })}
                  </>
                ) : null}
              </Header>
            )}
            {route.name === "overview" ? (
              <Overview index={index} daily={daily} lang={lang} sort={s} onSort={setSort} />
            ) : !known ? (
              <DomainMissing id={route.id} arrive={arrive} />
            ) : (
              domain(route, index.domains, s === "studied" || s === "reach" || s === "cards" || s === "leaves" || s === "order" ? s : "studied")
            )}
          </AppCtx.Provider>
        </ThemeCtx.Provider>
      </StringsCtx.Provider>
    );
  }

  // the rail sits outside the keyed page, so it keeps its scroll position and focus from one domain to the next
  function domain(r: Exclude<Route, { name: "overview" }>, domains: IndexDomain[], railSort: SortKey) {
    const present = r.name === "present";
    const card = r.name === "domain" ? r.card : null;
    return (
      <div class={present ? undefined : `app${card ? " app--card" : ""}`}>
        {!present && <Rail domains={domains} current={r.id} sort={railSort} onSort={setSort} />}
        <DomainPage
          key={r.id}
          id={r.id}
          node={r.name === "domain" ? r.node : null}
          card={card}
          present={present}
          query={query}
          onQuery={setQuery}
          theme={theme}
          arrive={arrive}
          say={say}
        />
      </div>
    );
  }
}
