import type { Lang } from "../../../contract";

/** One card's mark: filled when studied, hollow when not. */
export function Tick({ seen, lang }: { seen: boolean | null; lang: Lang }) {
  const word = seen === null ? "" : seen ? (lang === "en" ? "studied" : "学过") : lang === "en" ? "not studied" : "没学";
  return (
    <i class={`shelves-tick${seen ? " is-on" : ""}`} title={word || undefined}>
      {word && <span class="sr">{word}</span>}
    </i>
  );
}
