import { lazy, Suspense } from "preact/compat";
import { useCallback, useEffect, useState } from "preact/hooks";
import { ownCards } from "../../cards";
import { describeError, HttpError } from "../../loader";
import { getStrings } from "../../strings";
import { useKernel, useL, useLog, type Subject } from "../kernel/hooks";
import type { Place } from "../kernel/place";
import type { Atlas, CardHandle, MapHandle, World } from "../kernel/protocol";
import type { Recipe } from "../kernel/recipe";
import { turnOf } from "../kernel/route";
import { firstReadable } from "../kernel/trail";
import { hrefOf } from "../kernel/place";
import { shelf } from "../shelf";
import type { Going } from "./usePlace";
import { Boundary } from "./Boundary";
import { usePart } from "./usePart";

export interface StageProps {
  atlas: Atlas;
  place: Place;
  going: Going;
  remote: Subject | null;
  world: World | null;
  recipe: Recipe;
}

export function HomeStage({ atlas, place, going, recipe }: StageProps) {
  const { Part } = usePart(shelf.parts.home, recipe.home);
  if (place.at !== "home" || !Part) return null;
  return (
    <div class="stage stage--home">
      <Boundary of={recipe.home}><Part atlas={atlas} go={going.go} href={(m) => hrefOf(going.peek(m))} /></Boundary>
    </div>
  );
}

const Making = lazy(() => import("../making"));
export function MakingStage({ atlas, place, going, recipe }: StageProps) {
  if (place.at !== "making") return null;
  return (
    <div class="stage stage--making">
      <Suspense fallback={null}>
        <Making atlas={atlas} go={going.go} href={(m) => hrefOf(going.peek(m))} shelf={shelf} recipe={recipe} />
      </Suspense>
    </div>
  );
}

/** Kept mounted (hidden, asleep) behind a card, so coming back finds the same view, scroll and zoom. */
export function MapStage({ atlas, place, going, remote, world, recipe, handle }: StageProps & { handle: { current: MapHandle | null } }) {
  const l = useL();
  const { Part, failed } = usePart(shelf.parts.map, recipe.map);
  const active = place.at === "map";
  const [wanted, setWanted] = useState(active);
  useEffect(() => void (active && setWanted(true)), [active]);
  const expose = useCallback((h: MapHandle | null) => void (handle.current = h), [handle]);
  const { go } = going;
  const at = place.at === "map" || place.at === "card" ? place : null;
  // what is picked is likely to be read next
  useEffect(() => void (active && at?.node && world?.warm(at.node)), [active, at?.node, world?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!wanted && !active) return null;
  const broken = remote?.status === "error" ? remote.error : null;
  const read = (nodeId: string, cardId?: string | null) => {
    const n = world?.tree.byId.get(nodeId);
    const hit = n && firstReadable(world!.trail, n);
    if (hit) go({ do: "read", domain: world!.id, node: hit.id, card: hit.id === nodeId ? cardId : null });
  };
  return (
    <main class="stage stage--map" inert={!active} aria-hidden={!active} aria-label={l("地图", "Map")}>
      {failed && <p class="stage-note">{l("这个模块没有加载成功，换一个试试。", "This part did not load. Try another one.")}</p>}
      {broken && active && <Broken error={broken} retry={remote!.again} />}
      {Part && !broken && (
        <Boundary of={`${recipe.map}/${at?.domain}`}><Part
          atlas={atlas}
          world={world}
          domainId={at?.domain ?? null}
          selected={at?.node ?? null}
          active={active}
          onSelect={(n, d) => go({ do: "map", domain: d ?? at?.domain, node: n }, !d || d === at?.domain)}
          onRead={read}
          onSubject={(d, quiet) => go({ do: "map", domain: d }, quiet)}
          expose={expose}
        /></Boundary>
      )}
    </main>
  );
}

export function CardStage({ atlas, place, going, remote, world, recipe, handle }: StageProps & { handle: { current: CardHandle | null } }) {
  const l = useL();
  const { journal } = useKernel();
  const log = useLog();
  const { Part } = usePart(shelf.parts.card, recipe.card);
  const { Part: Companion } = usePart(shelf.parts.companion, recipe.companion);
  const expose = useCallback((h: CardHandle | null) => void (handle.current = h), [handle]);
  const { go } = going;
  const at = place.at === "card" ? place : null;
  const node = at && world ? (world.tree.byId.get(at.node) ?? null) : null;
  const text = node && world ? world.cards(node.id) : null;
  const turn = node && world ? turnOf(world, node.id, log) : null;
  useEffect(() => {
    if (!node || !world) return;
    world.warm(node.id);
    if (turn?.next) world.warm(turn.next.id);
    journal.visit(world.id, node.id, node.title);
  }, [node?.id, world?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // a branch without cards of its own (a link, M on the map): what is meant is its first leaf
  const deeper = node && world && !ownCards(node) ? firstReadable(world.trail, node) : null;
  useEffect(() => void (deeper && world && go({ do: "read", domain: world.id, node: deeper.id }, true)), [deeper?.id, world?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!at) return null;
  if (remote?.status === "error") return <main class="stage stage--card"><Broken error={remote.error} retry={remote.again} /></main>;
  const cards = Array.isArray(text) ? text : null;
  const current = cards?.find((c) => c.id === at.card)?.id ?? cards?.[0]?.id ?? null;
  const read = (n: string, card?: string | null) => go({ do: "read", domain: at.domain, node: n, card });
  const missing = world && !deeper && (!node || cards?.length === 0) ? l("这里没有卡片。", "There are no cards here.") : text instanceof Error ? describeError(text, getStrings(atlas.lang)) : null;
  return (
    <main class="stage stage--card" aria-label={l("阅读", "Reading")}>
      {missing ? (
        <div class="stage-note" role="alert">
          <p>{missing}</p>
          {text instanceof Error && <button class="btn" onClick={() => world!.retry(node!.id)}>{l("重试", "Retry")}</button>}{" "}
          <button class="btn" onClick={() => go({ do: "map", domain: world ? at.domain : null })}>{l("回到地图", "Back to the map")}</button>
        </div>
      ) : (
        !(Part && world && node && cards && current) ? (
          <p class="stage-wait" role="status">{l("正在读取…", "Loading…")}</p>
        ) : (
          <>
            <Boundary of={`${recipe.card}/${node.id}`}><Part key={node.id} atlas={atlas} world={world} node={node} cards={cards} current={current} active onCurrent={(c) => go({ do: "read", domain: at.domain, node: node.id, card: c }, true)} onLeaf={read} prev={turn!.prev} next={turn!.next} onMap={() => go({ do: "flip" })} expose={expose} /></Boundary>
            {Companion && <Boundary of={`${recipe.companion}/${node.id}`}><Companion atlas={atlas} world={world} node={node} cards={cards} current={current} next={turn!.next} onRead={read} onMap={() => go({ do: "flip" })} /></Boundary>}
          </>
        )
      )}
    </main>
  );
}

function Broken({ error, retry }: { error: Error; retry?: () => void }) {
  const l = useL();
  const { lang } = useKernel();
  return (
    <div class="stage-note" role="alert">
      <p>{error instanceof HttpError && error.status === 404 ? l("这里没有这个学科，可能改了名字。", "There is no such subject here. It may have been renamed.") : describeError(error, getStrings(lang))}</p>
      {retry && <button class="btn" onClick={retry}>{l("重试", "Retry")}</button>}{" "}
      <a class="btn" href="#/map">{l("全部学科", "All subjects")}</a>
    </div>
  );
}
