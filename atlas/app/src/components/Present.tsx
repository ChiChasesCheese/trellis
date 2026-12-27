import { useContentLang } from "../context";
import { useEffect, useRef, useState } from "preact/hooks";
import type { DomainDoc } from "../contract";
import type { Tree } from "../tree";
import { summaryOf } from "../tree";
import { shortTitle } from "../catalogue";
import { fill, useT } from "../strings";
import { Strip } from "./Strip";
import { useMedia } from "../hooks";
import "./ReadingPane.css";
import "./Present.css";

/** A slide lists this many children; the rest is a count. A slide is read at a glance, not scrolled. */
export const SLIDE_KIDS = 20;
/** a phone slide lists only what fits its height (the rest is the "+N 个" line), so nothing scrolls inside a slide */
export const SLIDE_KIDS_PHONE = 7;

interface Count {
  id: string;
  title: string;
  studied: number | null;
  cards: number;
}

/** Give focus back to the link that opens this presentation, once the page under it is drawn again (two frames, so that
 * the page's own focus move for the new route has had its turn). */
function returnFocus(domainId: string): void {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const links = [...document.querySelectorAll<HTMLAnchorElement>(`a[href="#/present/${encodeURIComponent(domainId)}"]`)];
      (links.find((a) => a.getClientRects().length) ?? links[0])?.focus();
    }),
  );
}

/** Full-screen walk: a cover, then the top-level branches. Arrows, Space or swipe move, ↑ ↓ scroll a slide that does
 * not fit, Esc leaves. */
export function Present({ domain, tree, exit }: { domain: DomainDoc; tree: Tree; exit: () => void }) {
  const t = useT();
  const content = useContentLang();
  const cap = useMedia("(max-width: 700px)") ? SLIDE_KIDS_PHONE : SLIDE_KIDS;
  const [i, setI] = useState(0);
  // a branch with no cards has nothing to show: the walk skips it (unless no branch has cards)
  const withCards = tree.roots.filter((n) => n.cards > 0);
  const branches = withCards.length ? withCards : tree.roots;
  const cover = { title: shortTitle(domain.title), studied: domain.studied ?? 0, cards: domain.cards, kids: branches as Count[] };
  const slides = branches.length ? [cover, ...branches] : [];
  const last = slides.length - 1;
  const dialog = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const go = (d: number) => {
    body.current?.scrollTo?.({ top: 0 });
    setI((x) => Math.max(0, Math.min(last, x + d)));
  };
  const down = useRef<number | null>(null);

  useEffect(() => {
    dialog.current?.focus();
    return () => returnFocus(domain.id);
  }, [domain.id]);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      // a focused button keeps its own keys
      if ((e.key === " " || e.key === "Enter") && (e.target as Element).closest?.("button")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") go(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") go(-1);
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") body.current?.scrollBy?.({ top: e.key === "ArrowDown" ? 120 : -120 });
      else if (e.key === "Escape") exit();
      else if (e.key === "Tab") {
        // the dialog covers the page: Tab goes round its own buttons
        const own = [...(dialog.current?.querySelectorAll("button") ?? [])];
        const at = own.indexOf(document.activeElement as HTMLButtonElement);
        const next = e.shiftKey ? (at <= 0 ? own.length - 1 : at - 1) : (at + 1) % own.length;
        own[next]?.focus();
      } else return;
      e.preventDefault();
    };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  });

  const s = slides[i];
  if (!s) {
    return (
      <div class="pres" role="dialog" aria-modal="true" aria-label={t.presentDialog} tabIndex={-1} ref={dialog}>
        <div class="pres-top">
          <span class="meta">{shortTitle(domain.title)}</span>
          <button class="btn" onClick={exit}>{t.exit}</button>
        </div>
        <p class="empty" style="margin:var(--s6)">{t.noBranches}</p>
      </div>
    );
  }
  return (
    <div
      class="pres"
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      ref={dialog}
      aria-label={fill(t.presentAria, { title: shortTitle(domain.title) })}
      onTouchStart={(e) => (down.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        const x0 = down.current;
        const x1 = e.changedTouches[0]?.clientX;
        down.current = null;
        if (x0 != null && x1 != null && Math.abs(x1 - x0) > 50) go(x1 < x0 ? 1 : -1);
      }}
    >
      <div class="pres-top">
        <span class="meta">
          {shortTitle(domain.title)}　<span class="num">{i + 1} / {slides.length}</span>
        </span>
        <button class="btn" onClick={exit} aria-label={t.exitLabel}>{t.exit}</button>
      </div>
      <div class="pres-body" ref={body}>
        <section class="pres-slide" aria-live="polite">
          <h1 lang={content}>{s.title}</h1>
          {"summary" in s && summaryOf(s) && <p class="sum">{summaryOf(s)}</p>}
          <div class="figure">
            <b>{s.studied ?? 0}</b>
            <span>{fill(t.figureStudied, { n: s.cards })}</span>
          </div>
          <Strip studied={s.studied} cards={s.cards} max={32} big />
          {s.kids.length > 0 && (
            <>
              <ul class="kids" lang={content}>
                {s.kids.slice(0, cap).map((k) => (
                  <li key={k.id}>
                    <span style="font-size:13.5px">{k.title}</span>
                    <span class="num">{k.studied ?? 0}/{k.cards}</span>
                    <Strip studied={k.studied} cards={k.cards} max={24} />
                  </li>
                ))}
              </ul>
              {s.kids.length > cap && <p class="more">{fill(t.moreKids, { n: s.kids.length - cap })}</p>}
            </>
          )}
        </section>
      </div>
      <div class="pres-nav">
        <button class="btn" onClick={() => go(-1)} aria-disabled={i === 0} aria-label={t.prevSlide}>←</button>
        <button class="btn" onClick={() => go(1)} aria-disabled={i === last} aria-label={t.nextSlide}>→</button>
      </div>
    </div>
  );
}
