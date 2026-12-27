import { useEffect, useMemo, useState } from "preact/hooks";
import { useKernel } from "../kernel/hooks";
import type { Atlas, World } from "../kernel/protocol";
import type { Loader } from "../../loader";
import { entry, type Entry } from "./search";

export type Hit =
  | { kind: "subject"; domain: string; label: string }
  | { kind: "node"; domain: string; node: string; label: string; where: string }
  | { kind: "card"; domain: string; node: string; card: string; label: string; where: string };

/** kept with the loader that read them: another language is another loader */
const read = new WeakMap<Loader, Map<string, Entry<Hit>[]>>();
const namesOf = (loader: Loader) => read.get(loader) ?? read.set(loader, new Map()).get(loader)!;

/** Every name there is. The open subject is ready at once; card names of the others arrive while the palette is open. */
export function useNames(atlas: Atlas, world: World | null, on: boolean): { here: Entry<Hit>[]; all: Entry<Hit>[]; loading: boolean } {
  const { loader } = useKernel();
  const elsewhere = namesOf(loader);
  const [seen, setSeen] = useState(elsewhere.size);
  const domains = atlas.index.domains;
  useEffect(() => {
    if (!on) return;
    let live = true;
    for (const d of domains) {
      if (elsewhere.has(d.id) || !d.cards) continue;
      loader.find(`d/${encodeURIComponent(d.id)}/cards/find.json`).then(
        (list) => elsewhere.set(d.id, list.map(([card, node, label]) => entry<Hit>(label, { kind: "card", domain: d.id, node, card, label, where: d.title }, 0.9))),
        () => elsewhere.set(d.id, []), // an older export without the list: its subject is still found by name
      ).then(() => live && setSeen(elsewhere.size));
    }
    return () => {
      live = false;
    };
  }, [on, domains, loader]);
  const here = useMemo(() => {
    if (!world) return [];
    const nodes = [...world.tree.byId.values()].map((n) => entry<Hit>(n.title, { kind: "node", domain: world.id, node: n.id, label: n.title, where: (n.parent && world.tree.byId.get(n.parent)?.title) || world.title }, 1.15));
    const cards = world.trail.flatMap((n) => (world.names(n.id) ?? []).map((c) => entry<Hit>(c.label ?? c.id, { kind: "card", domain: world.id, node: n.id, card: c.id, label: c.label ?? c.id, where: n.title }, 1.05)));
    return [...nodes, ...cards];
  }, [world]);
  const subjects = useMemo(() => domains.map((d) => entry<Hit>(d.title, { kind: "subject", domain: d.id, label: d.title }, 1.3)), [domains]);
  const all = useMemo(() => [...subjects, ...here, ...[...elsewhere].filter(([id]) => id !== world?.id).flatMap(([, es]) => es)], [subjects, here, world?.id, seen]); // eslint-disable-line react-hooks/exhaustive-deps
  return { here, all, loading: on && seen < domains.filter((d) => d.cards).length };
}
