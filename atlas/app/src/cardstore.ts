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
  requestAll: () => void;
  /** a link to one card: read the file that holds it (via the domain's card -> branch map), else the whole domain */
  requestCard: (cardId: string) => void;
  retryNode: (nodeId: string) => void;
  retryRows: (nodeId: string) => void;
  /** the whole-domain file has been read, so a card id that is not in `index` does not exist */
  complete: boolean;
}

const WHOLE = "*";

/** Cards load when something needs them and are cached per file: a branch file when the index lists one, else the
 * domain's whole `cards.jsonl`. Nothing is read for a domain nobody opens a leaf in. */
export function useCardStore(loader: Loader, domainId: string, tree: Tree | null, cardFiles: Record<string, string> | undefined, cardWhere?: string | null, cardFind?: string | null): CardStore {
  const [files, setFiles] = useState<Record<string, Remote<CardLine[]>>>({});
  const asked = useRef(new Set<string>());
  const [list, setList] = useState<Remote<CardFind[]> | null>(null);
  const askedList = useRef(false);
  useEffect(() => {
    askedList.current = false;
    setList(null);
  }, [domainId, cardFind]);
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
      if (!force && asked.current.has(key)) return;
      asked.current.add(key);
      setFiles((f) => ({ ...f, [key]: { status: "loading" } }));
      loader.cards(domainId, key === WHOLE ? null : key, cardFiles).then(
        (data) => alive.current && setFiles((f) => ({ ...f, [key]: { status: "ok", data } })),
        (error) => alive.current && setFiles((f) => ({ ...f, [key]: { status: "error", error: error instanceof Error ? error : new Error(String(error)) } })),
      );
    },
    [loader, domainId, cardFiles],
  );

  const loadList = useCallback(
    (force = false) => {
      if (!cardFind || (!force && askedList.current)) return;
      askedList.current = true;
      setList({ status: "loading" });
      loader.find(cardFind).then(
        (data) => alive.current && setList({ status: "ok", data }),
        (error) => alive.current && setList({ status: "error", error: error instanceof Error ? error : new Error(String(error)) }),
      );
    },
    [loader, cardFind],
  );

  const bodies = useMemo(() => {
    const lists: CardLine[][] = [];
    for (const f of Object.values(files)) if (f.status === "ok") lists.push(f.data);
    return indexCards(lists);
  }, [files]);
  const index = useMemo(() => mergeCards(list?.status === "ok" ? list.data : null, bodies), [list, bodies]);

  const fileFor = (nodeId: string) => (files[WHOLE]?.status === "ok" ? files[WHOLE] : files[keyOf(nodeId)]);
  const bodyState = useCallback((nodeId: string): Load => fileFor(nodeId)?.status ?? "idle", [files, keyOf]); // eslint-disable-line react-hooks/exhaustive-deps
  const bodyError = useCallback((nodeId: string) => { const f = fileFor(nodeId); return f?.status === "error" ? f.error : null; }, [files, keyOf]); // eslint-disable-line react-hooks/exhaustive-deps
  // rows come from the list when the export has one; bodies already read count too (the whole-domain file covers every row)
  const state = useCallback(
    (nodeId: string): Load => (!cardFind || files[WHOLE]?.status === "ok" ? bodyState(nodeId) : list?.status ?? "idle"),
    [cardFind, files, list, bodyState],
  );
  const error = useCallback(
    (nodeId: string) => (!cardFind || files[WHOLE]?.status === "ok" ? bodyError(nodeId) : list?.status === "error" ? list.error : null),
    [cardFind, files, list, bodyError],
  );
  const requestNode = useCallback((nodeId: string) => load(asked.current.has(WHOLE) ? WHOLE : keyOf(nodeId)), [load, keyOf]);
  const requestRows = useCallback((nodeId: string) => (cardFind ? loadList() : requestNode(nodeId)), [cardFind, loadList, requestNode]);
  const requestAll = useCallback(() => load(WHOLE), [load]);
  const requestCard = useCallback(
    (cardId: string) => {
      if (!cardWhere || !cardFiles) return load(WHOLE);
      loader.where(cardWhere).then(
        (map) => alive.current && load(map[cardId] && cardFiles[map[cardId]] ? map[cardId] : WHOLE),
        () => alive.current && load(WHOLE),
      );
    },
    [loader, load, cardFiles, cardWhere],
  );
  const retryNode = useCallback((nodeId: string) => load(asked.current.has(WHOLE) ? WHOLE : keyOf(nodeId), true), [load, keyOf]);
  const retryRows = useCallback((nodeId: string) => (cardFind && files[WHOLE]?.status !== "ok" ? loadList(true) : retryNode(nodeId)), [cardFind, files, loadList, retryNode]);

  return { index, bodies, state, bodyState, error, bodyError, requestRows, requestNode, requestAll, requestCard, retryNode, retryRows, complete: files[WHOLE]?.status === "ok" };
}
