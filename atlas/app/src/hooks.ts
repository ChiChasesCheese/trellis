import { useCallback, useEffect, useState } from "preact/hooks";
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

const read = (): Theme | null => {
  try {
    const v = localStorage.getItem("atlas-theme");
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
};

/** Follows the system until the toggle is used. The attribute on <html> is what the tokens key on. */
export function useTheme(): [Theme, () => void] {
  const sysDark = useMedia("(prefers-color-scheme: dark)");
  const [chosen, setChosen] = useState<Theme | null>(read);
  const theme: Theme = chosen ?? (sysDark ? "dark" : "light");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const toggle = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setChosen(next);
    try {
      localStorage.setItem("atlas-theme", next);
    } catch {
      /* private window: the choice lasts for this page only */
    }
  }, [theme]);
  return [theme, toggle];
}
