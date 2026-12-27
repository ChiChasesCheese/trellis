import { useEffect, useMemo, useState } from "preact/hooks";
import { DEFAULT_SITE, normalizeSort, readProfile, type Lang, type SortKey } from "./contract";
import { getStrings, rich, StringsCtx } from "./strings";
import { onProxy } from "./translate";
import { setGlossary } from "./gloss";
import { AppCtx, ThemeCtx } from "./context";
import { useAsync, useChosenLang, useRoute, useTheme } from "./hooks";
import type { Loader } from "./loader";
import { Header } from "./components/Header";
import { Overview } from "./components/Overview";
import { DomainPage } from "./components/DomainPage";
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

  const ctx = useMemo(
    () => (boot.status === "ok" ? { loader, site: boot.data.site, external: loader.source.external } : null),
    [boot, loader],
  );
  useEffect(() => {
    if (boot.status !== "ok") return;
    document.title = boot.data.site.title;
    // on Google's translation proxy, the terms it would get wrong are handed over in English (gloss.ts)
    if (onProxy(location.hostname)) setGlossary(boot.data.site.glossary);
    // <html lang> names the interface's language; on the proxy it stays the content's, which is what gets translated
    const l = onProxy(location.hostname) ? boot.data.site.lang : (chosenLang ?? boot.data.site.lang);
    document.documentElement.lang = l === "en" ? "en" : "zh-CN";
  }, [boot, chosenLang]);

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

  return (
    <StringsCtx.Provider value={t}>
    <ThemeCtx.Provider value={theme}>
    <AppCtx.Provider value={ctx}>
      {loader.source.external && <ExternalBanner base={loader.source.base} />}
      {route.name !== "present" && (
        <Header title={site.title} lang={lang} onLang={proxied ? undefined : chooseLang} external={loader.source.external} source={source} theme={theme} onTheme={toggleTheme} query={route.name === "domain" ? query : undefined} onQuery={route.name === "domain" ? setQuery : undefined}>
          {route.name === "domain" && index.snapshot_date ? (
            <>
              {rich(t.summary, { studied: <b>{studied.toLocaleString("en-US")}</b>, cards: cards.toLocaleString("en-US"), date: index.snapshot_date })}
            </>
          ) : null}
        </Header>
      )}
      {route.name === "overview" ? (
        <Overview index={index} daily={daily} lang={lang} sort={s} onSort={setSort} />
      ) : (
        <DomainPage
          key={route.id}
          id={route.id}
          node={route.name === "domain" ? route.node : null}
          card={route.name === "domain" ? route.card : null}
          present={route.name === "present"}
          domains={index.domains}
          sort={s === "studied" || s === "reach" || s === "cards" || s === "leaves" || s === "order" ? s : "studied"}
          onSort={setSort}
          query={query}
          onQuery={setQuery}
          theme={theme}
        />
      )}
    </AppCtx.Provider>
    </ThemeCtx.Provider>
    </StringsCtx.Provider>
  );
}
