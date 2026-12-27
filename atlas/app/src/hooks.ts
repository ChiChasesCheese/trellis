import { useCallback, useEffect, useLayoutEffect, useState } from "preact/hooks";
import type { Lang } from "./contract";
import { parseHash, type Route } from "./router";

export function useRoute(): Route {
  const [hash, setHash] = useState(() => location.hash);
  useEffect(() => {
    const on = () => setHash(location.hash);
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return parseHash(hash);
}

export type Remote<T> = { status: "loading" } | { status: "error"; error: Error } | { status: "ok"; data: T };

export function useAsync<T>(run: () => Promise<T>, deps: unknown[]): [Remote<T>, () => void] {
  const [state, setState] = useState<Remote<T>>({ status: "loading" });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setState({ status: "loading" });
    run().then(
      (data) => live && setState({ status: "ok", data }),
      (error) => live && setState({ status: "error", error: error instanceof Error ? error : new Error(String(error)) }),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return [state, useCallback(() => setTick((t) => t + 1), [])];
}

export function useMedia(query: string): boolean {
  const get = () => (typeof matchMedia === "function" ? matchMedia(query).matches : false);
  const [m, setM] = useState(get);
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const mq = matchMedia(query);
    const on = () => setM(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return m;
}

export type Theme = "light" | "dark";

const stored = <T extends string>(key: string, allowed: readonly T[]): T | null => {
  try {
    const v = localStorage.getItem(key);
    return allowed.find((a) => a === v) ?? null;
  } catch {
    return null;
  }
};

const store = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private window: the choice lasts for this page only */
  }
};

/** public/theme.js reads the same key before the first paint */
const read = () => stored<Theme>("atlas-theme", ["light", "dark"]);

/** The interface language the reader chose here; null means the site's own. */
export function useChosenLang(): [Lang | null, (l: Lang) => void] {
  const [lang, setLang] = useState(() => stored<Lang>("atlas-lang", ["zh", "en"]));
  const choose = useCallback((l: Lang) => {
    setLang(l);
    store("atlas-lang", l);
  }, []);
  return [lang, choose];
}

/** Follows the system until the toggle is used. The attribute on <html> is what the tokens key on. */
export function useTheme(): [Theme, () => void] {
  const sysDark = useMedia("(prefers-color-scheme: dark)");
  const [chosen, setChosen] = useState<Theme | null>(read);
  const theme: Theme = chosen ?? (sysDark ? "dark" : "light");
  // before any effect that reads the tokens: a canvas asks for its colours as soon as the theme changes
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const toggle = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setChosen(next);
    store("atlas-theme", next);
  }, [theme]);
  return [theme, toggle];
}
