import type { ComponentChildren } from "preact";
import type { Theme } from "../hooks";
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
      <button class={`btn${onQuery ? "" : " push"}`} onClick={onTheme} aria-label={theme === "dark" ? t.themeToLight : t.themeToDark} title={t.themeTitle}>
        ◐
      </button>
    </header>
  );
}
