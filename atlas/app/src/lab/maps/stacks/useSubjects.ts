import { useEffect, useState } from "preact/hooks";
import type { IndexDomain } from "../../../contract";
import { buildTree } from "../../../tree";
import { useKernel } from "../../kernel/hooks";
import type { World } from "../../kernel/protocol";
import { bandsOf, type Band } from "./table/sections";

const AT_ONCE = 4;

/** Every subject's stacks, as their files arrive: the open one first. Reading stops while the map is asleep. A subject that
 * fails keeps its place on the table, empty; opening it shows the shell's own message and a way to try again. */
export function useSubjects(domains: readonly IndexDomain[], world: World | null, active: boolean): ReadonlyMap<string, Band[]> {
  const { loader } = useKernel();
  const [read, setRead] = useState<ReadonlyMap<string, Band[]>>(new Map());
  const [asked] = useState(() => new Set<string>());
  useEffect(() => {
    if (!world || read.has(world.id)) return;
    asked.add(world.id);
    setRead((m) => new Map(m).set(world.id, bandsOf(world.tree)));
  }, [world, read, asked]);
  useEffect(() => {
    if (!active) return;
    let live = true;
    // arrivals of one moment are laid on the table together
    let batch: [string, Band[]][] = [];
    let timer = 0;
    const flush = () => {
      timer = 0;
      const add = batch;
      batch = [];
      setRead((m) => new Map([...m, ...add]));
    };
    const queue = domains.filter((d) => !asked.has(d.id)).map((d) => d.id);
    const next = async (): Promise<void> => {
      const id = queue.shift();
      if (!live || !id) return;
      asked.add(id);
      try {
        const doc = await loader.domain(id);
        batch.push([id, bandsOf(buildTree(doc.nodes))]);
        if (live) timer ||= window.setTimeout(flush, 60);
        else asked.delete(id);
      } catch {
        asked.delete(id);
      }
      return next();
    };
    for (let i = 0; i < AT_ONCE; i++) void next();
    return () => {
      live = false;
      clearTimeout(timer);
      for (const [id] of batch) asked.delete(id);
    };
  }, [active, domains, loader, asked]);
  return read;
}
