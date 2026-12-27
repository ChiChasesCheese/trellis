import { useContentLang } from "../context";
import type { Tree, TNode } from "../tree";
import { ancestors } from "../tree";
import { shortTitle } from "../catalogue";
import { domainHref } from "../router";

/** The way up from a node: the domain, then each ancestor, then the node. A list, so the `›` between two stops is the
 * stop's own marker (CSS), never a span of its own that could wrap onto a line alone. On a phone the line is single:
 * the domain and the node keep their room, the stops between them are cut with an ellipsis (`crumb-mid`). */
export function Crumb({ domainId, domainTitle, tree, node }: { domainId: string; domainTitle: string; tree: Tree; node: TNode }) {
  const path = [...ancestors(tree, node.id).reverse(), node];
  return (
    <nav class="crumb" aria-label={shortTitle(domainTitle)}>
      <ol lang={useContentLang()}>
        <li class="crumb-first">
          <a href={domainHref(domainId)}>
            {shortTitle(domainTitle)}
          </a>
        </li>
        {path.map((p, i) => (
          <li key={p.id} class={i === path.length - 1 ? "crumb-last" : "crumb-mid"}>
            <a href={domainHref(domainId, { node: p.id })} aria-current={i === path.length - 1 ? "location" : undefined}>
              {p.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Under 1100 px the pane sits below the map: one row, 44 px tall, takes the reader back up to it. */
export function BackToMap({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button class="tomap" onClick={onClick}>
      {label}
    </button>
  );
}
