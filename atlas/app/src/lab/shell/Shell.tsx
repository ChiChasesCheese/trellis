import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import type { DailyDoc, IndexDoc, Lang, Site } from "../../contract";
import { english, preferred } from "../../english";
import { useAsync, useChosenLang, useMedia, useTheme } from "../../hooks";
import type { Loader } from "../../loader";
import { getStrings } from "../../strings";
import { Commands } from "../kernel/commands";
import { KernelCtx, useWorld, type Kernel } from "../kernel/hooks";
import { Journal } from "../kernel/journal";
import type { Place } from "../kernel/place";
import type { Atlas, CardHandle, MapHandle, World } from "../kernel/protocol";
import { ErrorState } from "../../components/States";
import { StringsCtx } from "../../strings";
import { carried, take } from "../sync/marks";
import { shelf } from "../shelf";
import { Bar } from "./Bar";
import { baseCommands } from "./base-commands";
import { RouteBar } from "./RouteBar";
import { Overlays, type Layer } from "./Overlays";
import { CardStage, HomeStage, MakingStage, MapStage } from "./Stages";
import { Toast, type Note } from "./Toast";
import { headOf, morph, type End } from "./transition";
import { useKeys } from "./useKeys";
import { usePlace } from "./usePlace";
import { useRecipe } from "./useRecipe";
import "../../styles/tokens.css";
import "../../styles/base.css";
import "./Shell.css";

interface Boot {
  site: Site;
  index: IndexDoc;
  daily: DailyDoc;
}

/** `?lang=en` in a link someone was sent; the button in the bar outlives it */
const linked = (): Lang | null => (/[?&]lang=(zh|en)\b/.exec(location.search)?.[1] as Lang | undefined) ?? null;

export function Shell({ loader: own }: { loader: Loader }) {
  const [asked, setAsked] = useState(linked);
  const [chosen, choose] = useChosenLang();
  const [site] = useAsync(() => own.site(), [own]);
  // the link's, then the reader's, then the browser's
  const lang: Lang = asked ?? chosen ?? preferred(site.status === "ok" ? site.data.lang : "zh", navigator.languages ?? []);
  const chooseLang = useCallback(
    (l: Lang) => {
      const q = new URLSearchParams(location.search);
      q.delete("lang");
      history.replaceState(history.state, "", `${location.pathname}${q.size ? `?${q}` : ""}${location.hash}`);
      setAsked(null);
      choose(l);
    },
    [choose],
  );
  const loader = useMemo(() => (lang === "en" ? english(own) : own), [own, lang]);
  const [journal] = useState(() => new Journal());
  const [boot, retry] = useAsync<Boot>(async () => {
    const [site, index, daily] = await Promise.all([loader.site(), loader.index(), loader.daily()]);
    return { site, index, daily };
  }, [loader]);
  if (boot.status === "error")
    return (
      <StringsCtx.Provider value={getStrings(lang)}>
        <ErrorState error={boot.error} retry={retry} />
      </StringsCtx.Provider>
    );
  return boot.status === "ok" ? <Ready key={lang} loader={loader} boot={boot.data} lang={lang} chooseLang={chooseLang} journal={journal} /> : <div class="boot" aria-busy="true" />;
}

/** Made anew in the other language: names are kept in many places, and none may stay behind. The address keeps the place. */
function Ready({ loader, boot, lang, chooseLang, journal }: { loader: Loader; boot: Boot; lang: Lang; chooseLang: (l: Lang) => void; journal: Journal }) {
  const [theme, toggleTheme] = useTheme();
  const still = useMedia("(prefers-reduced-motion: reduce)");
  const wide = useMedia("(min-width: 1100px)");
  const [recipe, setRecipe, skin] = useRecipe(shelf, theme);
  const [note, setNote] = useState<Note | null>(null);
  const [layer, setLayer] = useState<Layer>(null);
  const [commands] = useState(() => new Commands());
  // a link from another device brings its marks along: they join the journal, the link leaves the address
  useState(() => receive(journal, () => setLayer("sync")));
  const map = useRef<MapHandle | null>(null);
  const card = useRef<CardHandle | null>(null);

  const apply = useCallback((from: Place, to: Place, change: () => void) => {
    const cross = from.at !== to.at && (from.at === "card" || to.at === "card") && (from.at === "map" || to.at === "map");
    if (!cross) return change();
    const read = to.at === "card" ? to : from.at === "card" ? from : null;
    const w = worldRef.current;
    if (to.at === "card") w?.warm(to.node);
    const onMap = (): End | null => {
      const box = read && map.current?.rectOf(read.node, read.card);
      return box && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth ? box : null;
    };
    const onCard = () => headOf(card.current?.anchor() ?? null);
    if (to.at === "card") morph(onMap(), change, onCard, stillRef.current);
    else morph(onCard(), change, onMap, stillRef.current);
  }, []);
  const worldRef = useRef<World | null>(null);
  const stillRef = useRef(still);
  stillRef.current = still;
  const going = usePlace(apply);
  const { place, go } = going;

  const atlas: Atlas = useMemo(
    () => ({ ...boot, external: loader.source.external, lang, skin, dark: theme === "dark", still, wide }),
    [boot, loader, lang, skin, theme, still, wide],
  );
  const domainId = place.at === "map" || place.at === "card" ? place.domain : null;
  const remote = useWorld(loader, domainId);
  const world = remote?.status === "ok" ? remote.data : null;

  worldRef.current = world;

  const kernel: Kernel = useMemo(() => ({ loader, commands, journal, lang, toast: (text, undo) => setNote({ text, undo: !!undo, key: Date.now() }) }), [loader, commands, journal, lang]);

  // before the next paint, so two quick keys never act on the same old state
  useLayoutEffect(
    () => commands.add(baseCommands({ place, go, world, map, card, layer, setLayer, journal, toast: kernel.toast, lang, toggleTheme, chooseLang })),
    [commands, place, go, world, layer, journal, kernel, lang, toggleTheme, chooseLang],
  );
  const log = useLogOf(journal);
  const following = useKeys(commands, place, log.prefs.chars, () => layer === "palette");

  useEffect(() => void (document.documentElement.lang = lang === "en" ? "en" : "zh-CN"), [lang]);
  useEffect(() => {
    const names = [place.at === "making" ? (lang === "en" ? "How it is made" : "怎么做出来的") : null, "node" in place && place.node ? world?.tree.byId.get(place.node)?.title : null, world?.title, boot.site.title];
    document.title = names.filter(Boolean).join(" · ");
  }, [place, world, boot, lang]);

  // Back means "undo that step": a panel that was open over it does not outlive it
  useEffect(() => {
    const on = () => (setLayer(null), void receive(journal, () => setLayer("sync")));
    addEventListener("popstate", on);
    return () => removeEventListener("popstate", on);
  }, []);

  // what the line at the foot says belongs to the place it was said in
  const spot = `${place.at}/${"node" in place ? place.node : ""}`;
  useEffect(() => setNote((n) => (n && Date.now() - n.key > 300 ? null : n)), [spot]);

  const stage = { atlas, place, going, remote, world, recipe };
  return (
    <StringsCtx.Provider value={getStrings(lang)}>
    <KernelCtx.Provider value={kernel}>
      <Bar {...stage} onLang={chooseLang} onTheme={toggleTheme} setLayer={setLayer} layer={layer} />
      <RouteBar place={place} going={going} />
      <div class={`stages stages--${place.at}`}>
        <HomeStage {...stage} />
        <MakingStage {...stage} />
        <MapStage {...stage} handle={map} />
        <CardStage {...stage} handle={card} />
      </div>
      <Overlays {...stage} layer={layer} setLayer={setLayer} setRecipe={setRecipe} following={following} />
      <Toast note={note} onUndo={() => commands.run("undo")} onDone={() => setNote(null)} />
    </KernelCtx.Provider>
    </StringsCtx.Provider>
  );
}

function receive(journal: Journal, then: () => void): void {
  const marks = carried(location.hash);
  if (!marks) return;
  journal.set(take(marks));
  history.replaceState(history.state, "", location.pathname + location.search + "#/");
  then();
}
function useLogOf(journal: Journal) {
  const [log, set] = useState(journal.get);
  useEffect(() => journal.subscribe(() => set(journal.get())), [journal]);
  return log;
}
