import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { IndexDomain } from "../../../contract";
import { buildTree, type Tree } from "../../../tree";
import type { Kernel } from "../../kernel/hooks";
import type { World } from "../../kernel/protocol";
import { setSheet, type Sheet } from "./flow";
import type { Plate } from "./plate";

const AT_ONCE = 3;
const thrifty = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** The subjects' trees, set on the sheet as they arrive: the open one first, then the rest while the map is being looked at. */
export function useSubjects(loader: Kernel["loader"], domains: IndexDomain[], plate: Plate, world: World | null, domainId: string | null, awake: boolean): ReadonlyMap<string, Sheet> {
  const [trees, setTrees] = useState<ReadonlyMap<string, Tree>>(new Map());
  const asked = useRef(new Set<string>());
  useEffect(() => {
    // the open subject is on its way already (the shell asked for it); the others wait until it is in
    if (!awake || (domainId && !world) || (thrifty() && !world)) return;
    let live = true;
    let ready = new Map<string, Tree>();
    let timer = 0;
    const flush = () => {
      timer = 0;
      const batch = ready;
      ready = new Map();
      setTrees((t) => new Map([...t, ...batch]));
    };
    const queue = [...domains].filter((d) => !asked.current.has(d.id) && d.id !== world?.id).sort((a, b) => a.nodes - b.nodes);
    const next = (): void => {
      const d = live ? queue.shift() : undefined;
      if (!d) return;
      asked.current.add(d.id);
      loader.domain(d.id).then(
        (doc) => {
          ready.set(d.id, buildTree(doc.nodes));
          timer ||= window.setTimeout(flush, 60);
          next();
        },
        () => (asked.current.delete(d.id), next()),
      );
    };
    const wait = window.setTimeout(() => Array.from({ length: AT_ONCE }, next), 120);
    return () => {
      live = false;
      clearTimeout(wait);
    };
  }, [loader, domains, awake, domainId, world]);

  const set = useRef({ plate, sheets: new Map<string, { tree: Tree; sheet: Sheet }>() });
  return useMemo(() => {
    if (set.current.plate !== plate) set.current = { plate, sheets: new Map() };
    const done = set.current.sheets;
    const all = world ? new Map([...trees, [world.id, world.tree] as const]) : trees;
    const out = new Map<string, Sheet>();
    for (const [id, tree] of all) {
      const b = plate.byId.get(id);
      if (!b) continue;
      let hit = done.get(id);
      if (hit?.tree !== tree) done.set(id, (hit = { tree, sheet: setSheet(id, tree, b) }));
      out.set(id, hit.sheet);
    }
    return out;
  }, [plate, trees, world]);
}
