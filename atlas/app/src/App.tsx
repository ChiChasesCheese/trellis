import { useEffect, useMemo, useState } from "preact/hooks";
import type { SortKey } from "./contract";
import { AppCtx } from "./context";
import { useAsync, useRoute, useTheme } from "./hooks";
import type { Loader } from "./loader";
import { Header } from "./components/Header";
import { Overview } from "./components/Overview";
import { DomainPage } from "./components/DomainPage";
import { ErrorState, ExternalBanner, Loading } from "./components/States";
import "./styles/tokens.css";
import "./styles/base.css";
import "./components/Strip.css";
import "./App.css";

export function App({ loader }: { loader: Loader }) {
  const route = useRoute();
  const [theme, toggleTheme] = useTheme();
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
    if (boot.status === "ok") document.title = boot.data.site.title;
  }, [boot]);

  if (boot.status !== "ok" || !ctx)
    return (
      <>
        <Header title="Trellis" theme={theme} onTheme={toggleTheme} />
        {boot.status === "error" ? <ErrorState error={boot.error} retry={retry} /> : <Loading />}
      </>
    );
  const { site, index, daily } = boot.data;
  const s = sort ?? site.sort;
  const studied = index.domains.reduce((a, d) => a + (d.studied ?? 0), 0);
  const cards = index.domains.reduce((a, d) => a + d.cards, 0);

  return (
    <AppCtx.Provider value={ctx}>
      {loader.source.external && <ExternalBanner base={loader.source.base} />}
      {route.name !== "present" && (
        <Header title={site.title} theme={theme} onTheme={toggleTheme} query={route.name === "domain" ? query : undefined} onQuery={route.name === "domain" ? setQuery : undefined}>
          {route.name === "domain" && index.snapshot_date ? (
            <>
              学过 <b>{studied.toLocaleString("en-US")}</b> / {cards.toLocaleString("en-US")} 张卡，截至 {index.snapshot_date}
            </>
          ) : null}
        </Header>
      )}
      {route.name === "overview" ? (
        <Overview index={index} daily={daily} sort={s} onSort={setSort} />
      ) : (
        <DomainPage
          key={route.id}
          id={route.id}
          node={route.name === "domain" ? route.node : null}
          present={route.name === "present"}
          domains={index.domains}
          sort={s === "studied" || s === "reach" || s === "cards" || s === "leaves" || s === "order" ? s : "studied"}
          onSort={setSort}
          query={query}
          theme={theme}
        />
      )}
    </AppCtx.Provider>
  );
}
