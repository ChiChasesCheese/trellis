import { useCallback, useEffect, useMemo, useRef, useState } from "preact/hooks";
import { branchOf, indexCards, type CardIndex } from "./cards";
import type { CardLine } from "./contract";
import type { Remote } from "./hooks";
import type { Loader } from "./loader";
import type { Tree } from "./tree";

export interface CardStore {
  index: CardIndex;
  /** how loading the file that holds this node's cards is going */
  state: (nodeId: string) => "idle" | "loading" | "error" | "ok";
  error: (nodeId: string) => Error | null;
  /** ask for the cards of the branch this node sits in (the whole domain when the index lists no branch files) */
  requestNode: (nodeId: string) => void;
  requestAll: () => void;
  /** a link to one card: read the file that holds it (via the domain's card -> branch map), else the whole domain */
  requestCard: (cardId: string) => void;
  retryNode: (nodeId: string) => void;
  /** the whole-domain file has been read, so a card id that is not in `index` does not exist */
  complete: boolean;
}

const WHOLE = "*";

/** Cards load when something needs them and are cached per file: a branch file when the index lists one, else the
 * domain's whole `cards.jsonl`. Nothing is read for a domain nobody opens a leaf in. */
export function useCardStore(loader: Loader, domainId: string, tree: Tree | null, cardFiles: Record<string, string> | undefined, cardWhere?: string | null): CardStore {
  const [files, setFiles] = useState<Record<string, Remote<CardLine[]>>>({});
  const asked = useRef(new Set<string>());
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

  const index = useMemo(() => {
    const lists: CardLine[][] = [];
    for (const f of Object.values(files)) if (f.status === "ok") lists.push(f.data);
    return indexCards(lists);
  }, [files]);

  const fileFor = (nodeId: string) => (files[WHOLE]?.status === "ok" ? files[WHOLE] : files[keyOf(nodeId)]);
  const state = useCallback((nodeId: string) => fileFor(nodeId)?.status ?? "idle", [files, keyOf]); // eslint-disable-line react-hooks/exhaustive-deps
  const error = useCallback((nodeId: string) => { const f = fileFor(nodeId); return f?.status === "error" ? f.error : null; }, [files, keyOf]); // eslint-disable-line react-hooks/exhaustive-deps
  const requestNode = useCallback((nodeId: string) => load(asked.current.has(WHOLE) ? WHOLE : keyOf(nodeId)), [load, keyOf]);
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

  return { index, state, error, requestNode, requestAll, requestCard, retryNode, complete: files[WHOLE]?.status === "ok" };
}
