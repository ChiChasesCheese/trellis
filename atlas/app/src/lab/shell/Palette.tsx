import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import type { Command } from "../kernel/commands";
import { useKernel, useL, useLog } from "../kernel/hooks";
import type { Move } from "../kernel/place";
import { turnOf } from "../kernel/route";
import { Key } from "../ui/Key";
import type { OverlayProps } from "./Overlays";
import { best, entry, split } from "./search";
import { useNames, type Hit } from "./useNames";
import "./Palette.css";

interface Row {
  id: string;
  label: string;
  where?: string;
  key?: string;
  group: string;
  run: () => void;
  /** ⌘↵: see it on the map instead of reading it */
  map?: () => void;
}

/** One box for everything: names first, then what can be done. A dialog, so focus stays inside and returns where it was. */
export function Palette({ atlas, world, place, going, setLayer }: OverlayProps) {
  const l = useL();
  const { commands, lang } = useKernel();
  const log = useLog();
  const box = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const composing = useRef(false);
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const { all, loading } = useNames(atlas, world, true);
  const only = query.startsWith(">");

  // before the next paint: a fast typist's first letters must land here, not on the shortcuts underneath
  const open = useRef(true);
  useLayoutEffect(() => {
    const d = box.current!;
    open.current = true;
    // jsdom and very old browsers have no showModal; the dialog then opens without the backdrop
    d.showModal ? d.showModal() : d.setAttribute("open", "");
    // the `close` event arrives after this palette is gone: it must not close the panel a command has just opened
    return () => ((open.current = false), d.close?.());
  }, []);

  const close = () => setLayer(null);
  const go = (m: Move) => (close(), going.go(m));
  const goHit = (h: Hit): Pick<Row, "run" | "map"> => {
    if (h.kind === "subject") return { run: () => go({ do: "map", domain: h.domain }) };
    const map = () => go({ do: "map", domain: h.domain, node: h.node });
    // a branch without cards of its own opens on the map; the shell finds the first readable leaf from there
    return { map, run: h.kind === "card" ? () => go({ do: "read", domain: h.domain, node: h.node, card: h.card }) : map };
  };
  const doing = useMemo(() => commands.live(place).filter((c) => !c.quiet && c.id !== "palette").map((c) => entry<Command>(`${c.name[lang]} ${lang === "zh" ? c.name.en : ""}`, c)), [commands, place, lang]);
  const asRow = (c: Command, group: string): Row => ({ id: `do:${c.id}`, label: c.name[lang], key: c.keys?.[0], group, run: () => (close(), void c.run()) });

  const rows: Row[] = useMemo(() => {
    const q = only ? query.slice(1).trim() : query.trim();
    if (!q) {
      const node = "node" in place && place.node && world ? place.node : null;
      const next = node ? turnOf(world!, node, log).next : null;
      const back = log.recent.filter((r) => r.node !== node || r.domain !== world?.id).slice(0, 5);
      return [
        ...(only || !next ? [] : [{ id: "next", group: l("接着读", "Read on"), label: next.title, key: "]", run: () => go({ do: "read", domain: world!.id, node: next.id }) }]),
        ...(only ? [] : back.map((r) => ({ id: `r:${r.domain}/${r.node}`, group: l("最近", "Recent"), label: r.title || r.node, where: atlas.index.domains.find((d) => d.id === r.domain)?.title, run: () => go({ do: "read", domain: r.domain, node: r.node }) }))),
        ...doing.map((e) => asRow(e.data, l("可以做的", "Actions"))),
      ];
    }
    // a command called by its whole name is what was meant
    const named = only ? [] : doing.filter((e) => [e.data.name.zh, e.data.name.en].some((n) => n.toLowerCase() === q.toLowerCase()));
    const names = only ? [] : best(all, q, 9).map((e): Row => ({ id: `${e.data.kind}:${e.data.domain}/${"card" in e.data ? e.data.card : "node" in e.data ? e.data.node : ""}`, label: e.data.label, where: "where" in e.data ? e.data.where : l("学科", "Subject"), group: l("找到的", "Found"), ...goHit(e.data) }));
    return [...named.map((e) => asRow(e.data, l("可以做的", "Actions"))), ...names, ...best(doing, q, only ? 12 : 4).filter((e) => !named.includes(e)).map((e) => asRow(e.data, l("可以做的", "Actions")))];
  }, [query, all, doing, log.recent, world, place, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => setAt(0), [query]);
  useEffect(() => list.current?.children[0] && list.current.querySelector("[aria-selected=true]")?.scrollIntoView?.({ block: "nearest" }), [at, rows]);
  const chosen = rows[Math.min(at, rows.length - 1)];

  const onKey = (e: KeyboardEvent) => {
    // while a Chinese word is being composed, Enter, Esc and the arrows belong to the input method
    if (e.isComposing || composing.current || e.keyCode === 229) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") return; // the shell closes it
    e.stopPropagation();
    const move = (n: number) => (e.preventDefault(), setAt((i) => (Math.min(i, rows.length - 1) + n + rows.length) % Math.max(1, rows.length)));
    if (e.key === "ArrowDown" || (e.ctrlKey && e.key === "n")) move(1);
    else if (e.key === "ArrowUp" || (e.ctrlKey && e.key === "p")) move(-1);
    else if (e.key === "Enter" && chosen) {
      e.preventDefault();
      ((e.metaKey || e.ctrlKey) && chosen.map ? chosen.map : chosen.run)();
    }
  };

  return (
    <dialog ref={box} class="pal" aria-label={l("搜索或执行命令", "Search or run a command")} onClose={() => open.current && close()} onClick={(e) => e.target === box.current && close()}>
      <div class="pal-in" onKeyDown={onKey}>
        <input
          autofocus
          role="combobox"
          aria-expanded="true"
          aria-controls="pal-list"
          aria-activedescendant={chosen ? `pal-${rows.indexOf(chosen)}` : undefined}
          aria-label={l("搜索", "Search")}
          placeholder={l("找主题、卡片、命令；拼音首字母也行", "Find a topic, a card or a command")}
          autocomplete="off"
          spellcheck={false}
          value={text}
          onCompositionStart={() => (composing.current = true)}
          onCompositionEnd={(e) => ((composing.current = false), setQuery(e.currentTarget.value))}
          onInput={(e) => (setText(e.currentTarget.value), composing.current || setQuery(e.currentTarget.value))}
        />
        <ul id="pal-list" role="listbox" ref={list} aria-label={l("结果", "Results")}>
          {rows.map((r, i) => {
            const [a, hit, b] = split(r.label, only ? query.slice(1) : query);
            return (
              <li key={r.id} id={`pal-${i}`} role="option" aria-selected={r === chosen} data-group={r.group !== rows[i - 1]?.group ? r.group : undefined} onPointerMove={() => i !== at && setAt(i)} onClick={r.run}>
                <span class="pal-label">{a}<mark>{hit}</mark>{b}</span>
                {r.where && <span class="pal-where">{r.where}</span>}
                {r.key && <Key of={r.key} />}
              </li>
            );
          })}
        </ul>
        {!rows.length && <p class="pal-none">{loading ? l("还在读取其他学科的卡片名…", "Still reading card names from the other subjects…") : l("没有找到。试试更短的词，或英文术语。", "Nothing found. Try a shorter word, or the term in Chinese.")}</p>}
        <p class="pal-foot">
          <span>{l("打开", "Open")}<Key of="enter" /></span>
          {chosen?.map && <span>{l("在地图上看", "Show on the map")}<Key of="mod+enter" /></span>}
          <span>{l("只看命令", "Commands only")}<Key of=">" /></span>
        </p>
      </div>
    </dialog>
  );
}
