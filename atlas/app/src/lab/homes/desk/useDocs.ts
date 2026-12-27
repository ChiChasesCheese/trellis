import { useCallback, useEffect, useState } from "preact/hooks";
import type { DomainDoc } from "../../../contract";
import { useKernel } from "../../kernel/hooks";

const NONE: DomainDoc[] = [];
export interface Docs {
  state: "loading" | "ok" | "error";
  docs: DomainDoc[];
  retry: () => void;
}

/** The few subjects the page plans from. One that fails does not hide the other; none at all is an error. */
export function useDocs(ids: string[]): Docs {
  const { loader } = useKernel();
  const [got, set] = useState<Omit<Docs, "retry">>({ state: "loading", docs: NONE });
  const [turn, setTurn] = useState(0);
  const key = ids.join("\n");
  useEffect(() => {
    let live = true;
    set({ state: "loading", docs: NONE });
    void Promise.allSettled(ids.map(loader.domain)).then((rs) => {
      const docs = rs.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      if (live) set({ state: ids.length && !docs.length ? "error" : "ok", docs });
    });
    return () => {
      live = false;
    };
  }, [loader, key, turn]); // eslint-disable-line react-hooks/exhaustive-deps
  return { ...got, retry: useCallback(() => setTurn((t) => t + 1), []) };
}
