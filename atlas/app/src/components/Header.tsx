import type { ComponentChildren } from "preact";
import type { Lang, Profile } from "../contract";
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
  lang?: Lang;
  /** absent where the language is not the reader's to choose (Google's proxy, or before site.json is read) */
  onLang?: (l: Lang) => void;
  source?: Profile["links"][number];
  /** someone else's data (`?data=`): the translated page reads only our own, so it would show another site's cards */
  external?: boolean;
  children?: ComponentChildren;
}

export function Header({ title, query, onQuery, theme, onTheme, lang, onLang, source, external, children }: Props) {
  const t = useT();
  // read at render: the header re-renders on every route change, so the link keeps the reader's place
  const to = lang === "en" && !external ? translateUrl(location) : null;
  const back = originalUrl(location);
  return (
    <header class="hdr">
      {title ? (
        <a class="mark" href="#/">
          {title}
        </a>
      ) : null}
      <span class="sum">{children}</span>
      {onQuery && (
        <input class="search" type="search" value={query} placeholder={t.searchPlaceholder} aria-label={t.searchLabel} onInput={(e) => onQuery((e.target as HTMLInputElement).value)} />
      )}
      <span class="tail">
        {source && (
          <a class="btn src" href={source.href} rel="noopener">
            {source.label}
          </a>
        )}
        {/* the cards in English through Google's proxy (translate.ts), or back to the original from there */}
        {to && (
          <a class="btn tr" href={to} rel="noopener" title={t.translateTo}>
            {t.translateCards}
          </a>
        )}
        {back && (
          <a class="btn tr" href={back} rel="noopener" translate={false} aria-label={`中文：${t.translateBack}`} title={t.translateBack}>
            中文
          </a>
        )}
        {onLang && (
          <button class="btn lang" translate={false} onClick={() => onLang(lang === "en" ? "zh" : "en")} aria-label={`${lang === "en" ? "中文" : "EN"}: ${t.langSwitch}`} title={t.langSwitch}>
            {lang === "en" ? "中文" : "EN"}
          </button>
        )}
        <button class="btn" onClick={onTheme} aria-label={theme === "dark" ? t.themeToLight : t.themeToDark} title={t.themeTitle}>
          ◐
        </button>
      </span>
    </header>
  );
}
