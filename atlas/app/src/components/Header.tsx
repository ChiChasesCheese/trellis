import type { ComponentChildren } from "preact";
import type { Theme } from "../hooks";
import "./Header.css";

interface Props {
  title: string;
  query?: string;
  onQuery?: (q: string) => void;
  theme: Theme;
  onTheme: () => void;
  children?: ComponentChildren;
}

export function Header({ title, query, onQuery, theme, onTheme, children }: Props) {
  return (
    <header class="hdr">
      <a class="mark" href="#/">
        {title}
      </a>
      <span class="sum">{children}</span>
      <span class="grow" />
      {onQuery && (
        <input class="search" type="search" value={query} placeholder="搜索节点" aria-label="在当前领域里搜索节点" onInput={(e) => onQuery((e.target as HTMLInputElement).value)} />
      )}
      <button class={`btn${onQuery ? "" : " push"}`} onClick={onTheme} aria-label={theme === "dark" ? "切换到亮色" : "切换到暗色"} title="亮色 / 暗色">
        ◐
      </button>
    </header>
  );
}
