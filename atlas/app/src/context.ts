import { createContext } from "preact";
import { useContext } from "preact/hooks";
import type { Site } from "./contract";
import type { Loader } from "./loader";

export interface Ctx {
  loader: Loader;
  site: Site;
  external: boolean;
}

export const AppCtx = createContext<Ctx | null>(null);
export const useApp = (): Ctx => {
  const c = useContext(AppCtx);
  if (!c) throw new Error("AppCtx missing");
  return c;
};

/** "light" or "dark", as the page shows it now; diagrams are drawn in the matching colours. */
export const ThemeCtx = createContext<"light" | "dark">("light");
export const useThemeName = () => useContext(ThemeCtx);

/** The language of the words on the cards and the nodes, which the reader's EN / 中文 choice does not change. Every
 * element that shows them carries it as `lang`, so a screen reader changes its voice (WCAG 3.1.2). */
export const langTag = (lang: string | undefined): string => (lang === "en" ? "en" : "zh-CN");
export const ContentLangCtx = createContext<string>("zh-CN");
export const useContentLang = (): string => useContext(ContentLangCtx);
