import { useEffect, useMemo, useState } from "preact/hooks";
import { branchOf } from "../../../cards";
import type { CardLine, DomainDoc } from "../../../contract";
import { buildTree } from "../../../tree";
import { useKernel } from "../../kernel/hooks";
import { minutesOf } from "../../kernel/trail";
import { keyOf } from "./planning";

/** What a leaf's own text says: how long it takes to read, by the chapter's own measure, and which cards it has. */
export interface Text {
  minutes: number;
  ids: string[];
}
export type Texts = ReadonlyMap<string, Text>;

function textsOf(domain: string, cards: CardLine[]): [string, Text][] {
  const by = new Map<string, CardLine[]>();
  for (const c of cards) by.set(c.node, [...(by.get(c.node) ?? []), c]);
  return [...by].map(([node, own]) => [keyOf({ domain, node }), { minutes: minutesOf(own), ids: own.map((c) => c.id) }]);
}

/** Reads the files the given leaves sit in, ahead of the reader, who is about to open them anyway. `waiting`: some are not in
 * yet. A file that fails is left at that: the leaf keeps its estimate, and opening it says what went wrong. */
export function useTexts(docs: DomainDoc[], want: readonly { domain: string; node: string }[]): { texts: Texts; waiting: boolean } {
  const { loader } = useKernel();
  const [files, setFiles] = useState<ReadonlyMap<string, [string, Text][]>>(new Map());
  const trees = useMemo(() => new Map(docs.map((d) => [d.id, { doc: d, tree: buildTree(d.nodes) }])), [docs]);
  const need = [...new Set(want.flatMap((w) => (trees.has(w.domain) ? [`${w.domain}\n${branchOf(trees.get(w.domain)!.tree, w.node)}`] : [])))];
  const missing = need.filter((f) => !files.has(f));
  const key = missing.join("\t");
  useEffect(() => {
    let live = true;
    for (const f of missing) {
      const [domain, branch] = f.split("\n") as [string, string];
      const put = (cards: CardLine[]) => live && setFiles((had) => new Map(had).set(f, textsOf(domain, cards)));
      loader.cards(domain, branch, trees.get(domain)!.doc.card_files).then(put, () => put([]));
    }
    return () => {
      live = false;
    };
  }, [loader, key]); // eslint-disable-line react-hooks/exhaustive-deps
  return { texts: useMemo(() => new Map([...files.values()].flat()), [files]), waiting: missing.length > 0 };
}
