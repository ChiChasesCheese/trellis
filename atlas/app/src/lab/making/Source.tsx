import { createContext } from "preact";
import { useContext } from "preact/hooks";
import type { Site } from "../../contract";

/** The public repository, from the site's own data; null when the data names none. */
export const Repo = createContext<string | null>(null);
export const repoOf = (site: Site): string | null => site.links?.find((k) => k.kind === "source" && /^https:\/\//.test(k.url))?.url ?? null;

/** A file named on the page is a link to that file. */
export function Source({ file, line, children }: { file: string; line?: number; children?: string }) {
  const repo = useContext(Repo);
  const name = children ?? file.replace("atlas/app/src/lab/", "");
  if (!repo) return <code>{name}</code>;
  return (
    <a class="making-src" href={`${repo}/blob/main/${file}${line ? `#L${line}` : ""}`}>
      <code>{name}</code>
    </a>
  );
}
