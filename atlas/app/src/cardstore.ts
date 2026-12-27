import { useCallback, useEffect, useMemo, useRef, useState } from "preact/hooks";
import { branchOf, indexCards, mergeCards, type CardIndex } from "./cards";
import type { CardFind, CardLine } from "./contract";
import type { Remote } from "./hooks";
import type { Loader } from "./loader";
import type { Tree } from "./tree";

type Load = "idle" | "loading" | "error" | "ok";

export interface CardStore {
  /** the rows: every card from the find index (id, node, label), each replaced by its body once that is read */
  index: CardIndex;
  /** the bodies read so far (front and back): what the reading pane and the card page show */
  bodies: CardIndex;
  /** how loading this node's rows is going (the find index, or the branch file for an export without one) */
  state: (nodeId: string) => Load;
  /** how loading this node's bodies (its branch file) is going */
  bodyState: (nodeId: string) => Load;
  error: (nodeId: string) => Error | null;
  bodyError: (nodeId: string) => Error | null;
  /** ask for what a row needs: the find index once per domain (an export without `card_find`: the node's branch file) */
  requestRows: (nodeId: string) => void;
  /** ask for the bodies of the branch this node sits in (the whole domain when the index lists no branch files) */
  requestNode: (nodeId: string) => void;
  /** a link to one card: read the file that holds it (via the domain's card -> branch map), else the whole domain */
  requestCard: (cardId: string) => void;
  /** where a card asked for by link stands while its body is not in `bodies` */
  linkState: (cardId: string) => LinkState;
  retryCard: (cardId: string) => void;
  retryNode: (nodeId: string) => void;
  retryRows: (nodeId: string) => void;
}

export type LinkState = { status: "loading" } | { status: "missing" } | { status: "error"; error: Error };

const WHOLE = "*";

/** Cards load when something needs them and are cached per file: a branch file when the index lists one, else the
 * domain's whole `cards.jsonl`. Nothing is read for a domain nobody opens a leaf in. */
export function useCardStore(loader: Loader, domainId: string, tree: Tree | null, cardFiles: Record<string, string> | undefined, cardWhere?: string | null, cardFind?: string | null): CardStore {
  // branch names repeat across subjects ("reliability"), so everything kept here is filed under the subject
  const own = `${domainId}/`;
  const [files, setFiles] = useState<Record<string, Remote<CardLine[]>>>({});
  const asked = useRef(new Set<string>());
  // card id -> the file asked for it; null when the card -> branch map says the domain has no such card
  const [linked, setLinked] = useState<ReadonlyMap<string, string | null>>(new Map());
  const [found, setFound] = useState<{ from: string; list: Remote<CardFind[]> } | null>(null);
  const list = found && found.from === cardFind ? found.list : null;
  const askedList = useRef<string | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const keyOf = useCallback(
    (nodeId: string) => {
      const b = tree ? branchOf(tree, nodeId) : nodeId;
      return cardFiles?.[b] ? b : WHOLE;
    },
    [tree, cardFiles],
  );

  const load = useCallback(
    (key: string, force = false) => {
      const at = own + key;
      if (!force && asked.current.has(at)) return;
      asked.current.add(at);
      setFiles((f) => ({ ...f, [at]: { status: "loading" } }));
      loader.cards(domainId, key === WHOLE ? null : key, cardFiles).then(
        (data) => alive.current && setFiles((f) => ({ ...f, [at]: { status: "ok", data } })),
        (error) => alive.current && setFiles((f) => ({ ...f, [at]: { status: "error", error: error instanceof Error ? error : new Error(String(error)) } })),
      );
    },
    [loader, domainId, own, cardFiles],
  );

  const loadList = useCallback(
    (force = false) => {
      if (!cardFind || (!force && askedList.current === cardFind)) return;
      askedList.current = cardFind;
      const put = (list: Remote<CardFind[]>) => alive.current && askedList.current === cardFind && setFound({ from: cardFind, list });
      put({ status: "loading" });
      loader.find(cardFind).then(
        (data) => put({ status: "ok", data }),
        (error) => put({ status: "error", error: error instanceof Error ? error : new Error(String(error)) }),
      );
    },
    [loader, cardFind],
  );

  const bodies = useMemo(() => {
    const lists: CardLine[][] = [];
    for (const [at, f] of Object.entries(files)) if (at.startsWith(own) && f.status === "ok") lists.push(f.data);
    return indexCards(lists);
  }, [files, own]);
  const index = useMemo(() => mergeCards(list?.status === "ok" ? list.data : null, bodies), [list, bodies]);

  const whole = files[own + WHOLE];
  const fileFor = (nodeId: string) => (whole?.status === "ok" ? whole : files[own + keyOf(nodeId)]);
  const bodyState = useCallback((nodeId: string): Load => fileFor(nodeId)?.status ?? "idle", [files, keyOf]); // eslint-disable-line react-hooks/exhaustive-deps
  const bodyError = useCallback((nodeId: string) => { const f = fileFor(nodeId); return f?.status === "error" ? f.error : null; }, [files, keyOf]); // eslint-disable-line react-hooks/exhaustive-deps
  // rows come from the list when the export has one; bodies already read count too (the whole-domain file covers every row)
  const state = useCallback(
    (nodeId: string): Load => (!cardFind || whole?.status === "ok" ? bodyState(nodeId) : list?.status ?? "idle"),
    [cardFind, files, list, bodyState],
  );
  const error = useCallback(
    (nodeId: string) => (!cardFind || whole?.status === "ok" ? bodyError(nodeId) : list?.status === "error" ? list.error : null),
    [cardFind, files, list, bodyError],
  );
  const requestNode = useCallback((nodeId: string) => load(asked.current.has(own + WHOLE) ? WHOLE : keyOf(nodeId)), [load, keyOf, own]);
  const requestRows = useCallback((nodeId: string) => (cardFind ? loadList() : requestNode(nodeId)), [cardFind, loadList, requestNode]);
  const requestCard = useCallback(
    (cardId: string) => {
      const read = (key: string | null) => {
        if (!alive.current) return;
        setLinked((m) => new Map(m).set(own + cardId, key));
        if (key) load(key);
      };
      if (!cardWhere || !cardFiles) return read(WHOLE);
      loader.where(cardWhere).then(
        (map) => {
          const branch = Object.prototype.hasOwnProperty.call(map, cardId) ? map[cardId]! : null;
          read(branch === null ? null : cardFiles[branch] ? branch : WHOLE);
        },
        () => read(WHOLE),
      );
    },
    [loader, load, own, cardFiles, cardWhere],
  );
  const linkState = useCallback(
    (cardId: string): LinkState => {
      const key = linked.get(own + cardId);
      if (key === null) return { status: "missing" };
      const file = key === undefined ? undefined : files[own + key];
      if (file?.status === "error") return { status: "error", error: file.error };
      return { status: file?.status === "ok" ? "missing" : "loading" };
    },
    [linked, files, own],
  );
  const retryCard = useCallback(
    (cardId: string) => {
      const key = linked.get(own + cardId);
      if (key) load(key, true);
    },
    [linked, load, own],
  );
  const retryNode = useCallback((nodeId: string) => load(asked.current.has(own + WHOLE) ? WHOLE : keyOf(nodeId), true), [load, keyOf, own]);
  const retryRows = useCallback((nodeId: string) => (cardFind && whole?.status !== "ok" ? loadList(true) : retryNode(nodeId)), [cardFind, files, loadList, retryNode]);

  return { index, bodies, state, bodyState, error, bodyError, requestRows, requestNode, requestCard, linkState, retryCard, retryNode, retryRows };
}
