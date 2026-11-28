import { useEffect, useMemo, useState } from "preact/hooks";
import type { ComponentType } from "preact";
import type { IndexDomain, SortKey } from "../contract";
import { useApp } from "../context";
import { useAsync, useMedia, type Theme } from "../hooks";
import { buildTree, openSet, search } from "../tree";
import { shortTitle } from "../catalogue";
import { hrefFor } from "../router";
import { Rail } from "./Rail";
import { TreeTable } from "./TreeTable";
import { ReadingPane } from "./ReadingPane";
import { Present } from "./Present";
import { Loading, ErrorState } from "./States";
import { Strip } from "./Strip";
import type { MapProps } from "./MindMap";
import "./DomainPage.css";

type View = "map" | "table";
const DEPTHS: [number, string][] = [[2, "2 层"], [3, "3 层"], [4, "4 层"], [99, "全部"]];

interface Props {
  id: string;
  node: string | null;
  present: boolean;
  domains: IndexDomain[];
  sort: SortKey;
  onSort: (k: SortKey) => void;
  query: string;
  theme: Theme;
}

export function DomainPage({ id, node, present, domains, sort, onSort, query, theme }: Props) {
  const { loader, site, external } = useApp();
  const [dom, retry] = useAsync(() => loader.domain(id), [id]);
  const narrow = useMedia("(max-width: 700px)");
  const [picked, setPicked] = useState<View | null>(null);
  const view: View = picked ?? (narrow ? "table" : "map");
  const [depth, setDepth] = useState(site.expand_depth);
  const [toggled, setToggled] = useState<Set<string>>(new Set());
  const [MapView, setMapView] = useState<ComponentType<MapProps> | null>(null);
  const [mapErr, setMapErr] = useState<Error | null>(null);

  const doc = dom.status === "ok" ? dom.data : null;
  const tree = useMemo(() => (doc ? buildTree(doc.nodes) : null), [doc]);
  const selected = node && tree?.byId.has(node) ? node : null;
  const found = useMemo(() => (tree && query.trim() ? search(tree, query) : null), [tree, query]);
  const base = useMemo(() => (tree ? openSet(tree, depth, selected, found) : new Set<string>()), [tree, depth, selected, found]);
  const open = useMemo(() => {
    const o = new Set(base);
    toggled.forEach((t) => (o.has(t) ? o.delete(t) : o.add(t)));
    return o;
  }, [base, toggled]);
  useEffect(() => setToggled(new Set()), [id, depth, query]);

  useEffect(() => {
    if (view !== "map" || MapView || present) return;
    import("./MindMap").then((m) => setMapView(() => m.default), (e) => setMapErr(e instanceof Error ? e : new Error(String(e))));
  }, [view, MapView, present]);

  const sel = selected && tree ? tree.byId.get(selected)! : null;
  const needCards = !!sel && sel.cards > 0;
  const [cards, retryCards] = useAsync(() => (needCards ? loader.cards(id) : Promise.resolve([])), [id, needCards]);

  const go = (nodeId: string | null) => {
    location.hash = hrefFor({ name: "domain", id, node: nodeId });
  };
  const toggle = (nid: string) =>
    setToggled((t) => {
      const n = new Set(t);
      n.has(nid) ? n.delete(nid) : n.add(nid);
      return n;
    });

  if (dom.status === "loading") return <div class="app"><Rail domains={domains} current={id} sort={sort} onSort={onSort} /><Loading /></div>;
  if (dom.status === "error" || !doc || !tree)
    return (
      <div class="app">
        <Rail domains={domains} current={id} sort={sort} onSort={onSort} />
        <ErrorState error={dom.status === "error" ? dom.error : new Error("空数据")} retry={retry} />
      </div>
    );

  if (present) return <Present domain={doc} tree={tree} exit={() => (location.hash = hrefFor({ name: "domain", id, node: null }))} />;

  const hasSnapshot = doc.snapshot_date != null;
  return (
    <div class="app">
      <Rail domains={domains} current={id} sort={sort} onSort={onSort} />
      <main class="main">
        <div class="bar">
          <h1>{shortTitle(doc.title)}</h1>
          <div class="seg" role="group" aria-label="视图">
            <button aria-pressed={view === "map"} onClick={() => setPicked("map")}>地图</button>
            <button aria-pressed={view === "table"} onClick={() => setPicked("table")}>目录</button>
          </div>
          <label class="depth">
            展开
            <select class="select" value={depth} onChange={(e) => setDepth(Number((e.target as HTMLSelectElement).value))}>
              {DEPTHS.map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </label>
          <a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href={`#/present/${encodeURIComponent(id)}`}>讲解</a>
          {view === "map" && (
            <div class="key" aria-hidden="true">
                  {[[0, "没学"], [1, "<25%"], [3, "50%+"], [5, "全部"]].map(([l, t]) => (
                    <span key={l}>
                      <span class="strip" style={`--fill:var(--leaf-${l || 1})`}><i class={l ? "on" : ""} /></span>
                      {t}
                    </span>
                  ))}
                  <span><Strip studied={0} cards={0} />无卡</span>
            </div>
          )}
        </div>
        {!doc.nodes.length && <p class="empty notice">这个领域还没有节点。</p>}
        {doc.nodes.length > 0 && !doc.cards && <p class="empty notice">这个领域还没有卡片，只有地图。</p>}
        {doc.nodes.length > 0 && !hasSnapshot && <p class="empty notice"><b>还没有学习数据。</b>地图照常可看，进度条先显示为空。</p>}
        <div class={`stage stage--${view}`}>
          {view === "map" ? (
            mapErr ? (
              <p class="empty notice">地图没能加载（{mapErr.message}）。目录视图是同一棵树。</p>
            ) : MapView ? (
              <>
                <MapView title={doc.title} studied={doc.studied ?? null} cards={doc.cards} tree={tree} open={open} hits={found?.hits ?? new Set()} selected={selected} theme={theme} onSelect={go} />
              </>
            ) : (
              <Loading what="正在加载地图" />
            )
          ) : (
            <TreeTable tree={tree} open={open} hits={found?.hits ?? new Set()} selected={selected} onSelect={go} onToggle={toggle} />
          )}
        </div>
      </main>
      <ReadingPane domain={doc} tree={tree} site={site} node={sel} cards={needCards ? cards : null} retryCards={retryCards} external={external} hasSnapshot={hasSnapshot} go={go} />
    </div>
  );
}
