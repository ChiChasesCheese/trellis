import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { cardLabel } from "../cards";
import { hrefFor } from "../router";
import { splitMatch, type Hit, type ResultList } from "../results";
import { fill, rich, useT } from "../strings";
import { cardSeen } from "../tree";
import { CardTick, SeenSr, Strip } from "./Strip";
import "./Results.css";

interface Props {
  domainId: string;
  query: string;
  list: ResultList;
  /** the card list is still being read: more rows may follow */
  waiting: boolean;
  onNode: (id: string) => void;
  onCard: (id: string) => void;
  onClear: () => void;
}

const Marked = ({ text, query }: { text: string; query: string }) => (
  <>
    {splitMatch(text, query).map((p, i) => (p.m ? <mark key={i}>{p.t}</mark> : p.t))}
  </>
);

/** What a search shows instead of the tree: a count, then one row per hit (nodes, then cards). The tree is not redrawn
 * around the hits; choosing a row selects it, clears the query, and the tree comes back with the choice framed. */
export function Results({ domainId, query, list, waiting, onNode, onCard, onClear }: Props) {
  const t = useT();
  const [at, setAt] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => setAt(0), [query]);

  const open = (h: Hit | undefined) => {
    if (!h) return;
    if (h.kind === "node") onNode(h.n.id);
    else onCard(h.card.id);
  };
  // ↑ ↓ Enter work wherever the reader is typing (the search box); Esc clears from anywhere. A row that has focus keeps
  // its own Enter: it is a link.
  const latest = useRef({ list, at, open, onClear });
  latest.current = { list, at, open, onClear };
  // a layout effect: the keys work from the frame the list appears in, not one frame later
  useLayoutEffect(() => {
    const on = (e: KeyboardEvent) => {
      const { list, at, open, onClear } = latest.current;
      const target = e.target as HTMLElement | null;
      const typing = !target || target === document.body || (target.tagName === "INPUT" && (target as HTMLInputElement).type === "search");
      if (e.key === "Escape") {
        onClear();
        e.preventDefault();
        return;
      }
      if (!typing || !list.rows.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const n = list.rows.length;
        setAt((x) => Math.max(0, Math.min(n - 1, x + (e.key === "ArrowDown" ? 1 : -1))));
      } else if (e.key === "Enter") {
        e.preventDefault();
        open(list.rows[at]);
      }
    };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }, []);
  useEffect(() => {
    box.current?.querySelector(".res-row--on")?.scrollIntoView?.({ block: "nearest" });
  }, [at, list]);

  const more = list.total - list.rows.length;
  return (
    <div class="res" ref={box} aria-label={t.resultsAria}>
      {list.total > 0 && (
        <p class="res-count" role="status">
          {rich(t.resultCount, { n: <b>{list.total}</b> })}
        </p>
      )}
      <ol class="res-list">
        {list.rows.map((h, i) => {
          const id = h.kind === "node" ? h.n.id : h.card.id;
          const href = hrefFor({ name: "domain", id: domainId, node: h.kind === "node" ? id : null, card: h.kind === "card" ? id : null });
          return (
            <li key={`${h.kind}:${id}`}>
              <a
                class={`res-row res-row--${h.kind}${i === at ? " res-row--on" : ""}`}
                href={href}
                aria-current={i === at ? "true" : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
                  e.preventDefault();
                  open(h);
                }}
              >
                <span class="res-main">
                  <span class="res-title">
                    {h.kind === "card" && <CardTick seen={cardSeen(h.n, h.card.id)} quiet />}
                    <Marked text={h.kind === "node" ? h.n.title : cardLabel(h.card)} query={query} />
                    {h.kind === "card" && <SeenSr seen={cardSeen(h.n, h.card.id)} />}
                  </span>
                  {h.kind === "node" && (
                    <span class="res-tail">
                      <Strip studied={h.n.studied} cards={h.n.cards} max={12} />
                      <span class="num">{h.n.studied ?? 0}/{h.n.cards}</span>
                    </span>
                  )}
                </span>
                {h.path.length > 0 && <span class="res-path">{h.path.join(" › ")}</span>}
              </a>
            </li>
          );
        })}
      </ol>
      {more > 0 && <p class="res-note">{fill(t.resultMore, { n: more })}</p>}
      {waiting && <p class="res-note">{t.cardsWait}</p>}
    </div>
  );
}
