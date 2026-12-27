import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { langTag } from "../../context";
import type { IndexDomain } from "../../contract";
import { useL, useLog } from "../kernel/hooks";
import { hrefOf } from "../kernel/place";
import type { Atlas, World } from "../kernel/protocol";
import "./Subject.css";

/** 「人性与决策：经得起重做的心理学」 is a name and what it is about */
export const nameParts = (title: string): [string, string] => {
  const m = /^(.{2,}?)(?:：|: )(.+)$/.exec(title) ?? /^(.{2,}?)\s*[（(](.+)[）)]$/.exec(title);
  return m ? [m[1]!, m[2]!] : [title, ""];
};

/** The subject one is in: its name leads to its map, the arrow opens the list of all of them. */
export function Subject({ atlas, id, world }: { atlas: Atlas; id: string; world: World | null }) {
  const l = useL();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => (document.removeEventListener("pointerdown", away), document.removeEventListener("focusin", away));
  }, [open]);
  useEffect(() => setOpen(false), [id]);
  const it = atlas.index.domains.find((d) => d.id === id);
  if (!it) return null;
  const close = () => (setOpen(false), button.current?.focus());
  return (
    <span class="subject" ref={root}>
      <a lang={langTag(it.lang)} title={it.title} href={hrefOf({ at: "map", domain: id, node: null })}>{world?.title ?? it.title}</a>
      <button ref={button} aria-expanded={open} aria-label={l("换一个学科", "Change the subject")} title={l("换一个学科", "Change the subject")} onClick={() => setOpen(!open)} />
      {open && <List domains={atlas.index.domains} here={id} onClose={close} />}
    </span>
  );
}

function List({ domains, here, onClose }: { domains: IndexDomain[]; here: string; onClose: () => void }) {
  const l = useL();
  const log = useLog();
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  // a finger has not asked for the keyboard
  useLayoutEffect(() => (matchMedia("(pointer: coarse)").matches ? box.current : field.current)?.focus(), []);
  const said = q.trim().toLowerCase();
  const fits = domains.filter((d) => `${d.title} ${d.id}`.toLowerCase().includes(said));
  const lately = said ? [] : [...new Set(log.recent.map((r) => r.domain))].filter((d) => d !== here).slice(0, 4).flatMap((d) => domains.find((x) => x.id === d) ?? []);
  const rest = fits.filter((d) => !lately.includes(d));

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") return e.preventDefault(), e.stopPropagation(), onClose();
    const links = [...box.current!.querySelectorAll<HTMLAnchorElement>("a")];
    if (e.key === "Enter" && e.target === field.current && said) return links[0]?.click();
    const by = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (by) {
      e.preventDefault();
      const at = links.indexOf(document.activeElement as HTMLAnchorElement) + by;
      (at < 0 ? field.current : links[Math.min(at, links.length - 1)])?.focus();
    }
    e.stopPropagation(); // the page's own letters stay out of a list one types in
  };
  const row = (d: IndexDomain) => {
    const [name, about] = nameParts(d.title);
    return (
      <li key={d.id}>
        <a lang={langTag(d.lang)} href={hrefOf({ at: "map", domain: d.id, node: null })} aria-current={d.id === here ? "true" : undefined} onClick={d.id === here ? onClose : undefined}>
          <b>{name}</b>
          <small>{`${d.studied ?? 0} / ${d.cards}`}</small>
          <s aria-hidden="true"><s style={{ width: `${(100 * (d.studied ?? 0)) / Math.max(1, d.cards)}%` }} /></s>
          {about && <i>{about}</i>}
        </a>
      </li>
    );
  };
  return (
    <div class="subjects" ref={box} tabIndex={-1} role="dialog" aria-label={l("换一个学科", "Change the subject")} onKeyDown={onKeyDown}>
      <input ref={field} type="search" value={q} onInput={(e) => setQ(e.currentTarget.value)} placeholder={l("找一个学科", "Find a subject")} aria-label={l("找一个学科", "Find a subject")} />
      <div class="subjects-lists">
        {lately.length > 0 && <><h2>{l("最近看过", "Lately")}</h2><ul>{lately.map(row)}</ul></>}
        {rest.length > 0 ? <><h2>{said ? l("找到的", "Found") : lately.length ? l("其他学科", "The others") : l("全部学科", "All subjects")}</h2><ul>{rest.map(row)}</ul></> : <p role="status">{l("没有这个学科", "No such subject")}</p>}
      </div>
    </div>
  );
}
