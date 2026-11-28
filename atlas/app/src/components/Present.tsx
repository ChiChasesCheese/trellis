import { useEffect, useRef, useState } from "preact/hooks";
import type { DomainDoc } from "../contract";
import type { Tree } from "../tree";
import { shortTitle } from "../catalogue";
import { Strip } from "./Strip";
import "./ReadingPane.css";
import "./Present.css";

/** Full-screen walk through the top-level branches. Arrows or swipe move, Esc leaves. */
export function Present({ domain, tree, exit }: { domain: DomainDoc; tree: Tree; exit: () => void }) {
  const [i, setI] = useState(0);
  const slides = tree.roots;
  const last = slides.length - 1;
  const go = (d: number) => setI((x) => Math.max(0, Math.min(last, x + d)));
  const down = useRef<number | null>(null);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") go(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") go(-1);
      else if (e.key === "Escape") exit();
      else return;
      e.preventDefault();
    };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  });

  const s = slides[i];
  if (!s) {
    return (
      <div class="pres" role="dialog" aria-label="讲解">
        <div class="pres-top">
          <span class="meta">{shortTitle(domain.title)}</span>
          <button class="btn" onClick={exit}>退出</button>
        </div>
        <p class="empty" style="margin:var(--s6)">这张地图还没有分支。</p>
      </div>
    );
  }
  return (
    <div
      class="pres"
      role="dialog"
      aria-label={`${shortTitle(domain.title)} 讲解`}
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
        <button class="btn" onClick={exit} aria-label="退出讲解（Esc）">退出</button>
      </div>
      <div class="pres-body">
        <section class="pres-slide" aria-live="polite">
          <h1>{s.title}</h1>
          {s.summary && <p class="sum">{s.summary}</p>}
          <div class="figure">
            <b>{s.studied ?? 0}</b>
            <span>/ {s.cards} 张学过</span>
          </div>
          <Strip studied={s.studied} cards={s.cards} max={32} big />
          {s.kids.length > 0 && (
            <ul class="kids">
              {s.kids.map((k) => (
                <li key={k.id}>
                  <span style="font-size:13.5px">{k.title}</span>
                  <span class="num">{k.studied ?? 0}/{k.cards}</span>
                  <Strip studied={k.studied} cards={k.cards} max={24} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <div class="pres-nav">
        <button class="btn" onClick={() => go(-1)} disabled={i === 0} aria-label="上一个">←</button>
        <button class="btn" onClick={() => go(1)} disabled={i === last} aria-label="下一个">→</button>
      </div>
    </div>
  );
}
