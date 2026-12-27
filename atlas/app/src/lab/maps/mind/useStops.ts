import { useCallback, useMemo } from "preact/hooks";
import { useLog } from "../../kernel/hooks";
import type { World } from "../../kernel/protocol";
import { stopMarks, type StopMark } from "../../ui/stops";

const RANK = { next: 0, ahead: 1, open: 2 };
const first = (a: StopMark | null, b: StopMark): StopMark => (a && (RANK[a.state] - RANK[b.state] || a.n - b.n) <= 0 ? a : b);

/** The stop of the route under way a title carries: a subject's or a branch's is the one that comes up first inside it. */
export function useStops(world: World | null): (key: string) => StopMark | null {
  const log = useLog();
  const marks = useMemo(() => {
    const out = new Map<string, StopMark>();
    for (const [key, m] of stopMarks(log)) {
      const cut = key.indexOf("/");
      const [domain, node] = [key.slice(0, cut), key.slice(cut + 1)];
      if (!world) out.set(domain, first(out.get(domain) ?? null, m));
      else if (domain === world.id) for (let n = world.tree.byId.get(node); n; n = n.parent ? world.tree.byId.get(n.parent) : undefined) out.set(n.id, first(out.get(n.id) ?? null, m));
    }
    return out;
  }, [log, world]);
  return useCallback((key) => marks.get(key) ?? null, [marks]);
}
