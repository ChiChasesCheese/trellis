import type { ComponentChildren } from "preact";
import type { Theme } from "../hooks";
import { originalUrl, translateUrl } from "../translate";
import { useT } from "../strings";
import "./Header.css";

interface Props {
  title?: string;
  query?: string;
  onQuery?: (q: string) => void;
  theme: Theme;
  onTheme: () => void;
  children?: ComponentChildren;
}

export function Header({ title, query, onQuery, theme, onTheme, children }: Props) {
  const t = useT();
  // read at render: the header re-renders on every route change, so the link keeps the reader's place
  const to = translateUrl(location);
  const back = originalUrl(location);
  return (
    <header class="hdr">
      {title ? (
        <a class="mark" href="#/">
          {title}
        </a>
      ) : null}
      <span class="sum">{children}</span>
      <span class="grow" />
      {onQuery && (
        <input class="search" type="search" value={query} placeholder={t.searchPlaceholder} aria-label={t.searchLabel} onInput={(e) => onQuery((e.target as HTMLInputElement).value)} />
      )}
      {/* the page in English through Google's proxy (translate.ts), or back to the original from there */}
      {(to || back) && (
        <a class="btn tr" href={(to ?? back)!} rel="noopener" translate={false} aria-label={to ? t.translateTo : t.translateBack} title={to ? t.translateTo : t.translateBack}>
          {to ? "EN" : "中文"}
        </a>
      )}
      <button class={`btn${onQuery || to || back ? "" : " push"}`} onClick={onTheme} aria-label={theme === "dark" ? t.themeToLight : t.themeToDark} title={t.themeTitle}>
        ◐
      </button>
    </header>
  );
}
