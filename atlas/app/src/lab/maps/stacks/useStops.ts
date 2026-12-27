import { useCallback, useLayoutEffect, useMemo } from "preact/hooks";
import { useLog } from "../../kernel/hooks";
import { underway } from "../../kernel/route";
import type { Engine } from "./engine";

/** Marks the stops of the route under way on the table; the answer tells a stack's number on it. */
export function useStops(engine: Engine | null, subject: string | null): (stack: string) => number | undefined {
  const log = useLog();
  const stops = useMemo(() => {
    const on = underway(log, null);
    return on?.stops.map((s, i) => ({ subject: s.domain, stack: s.node, n: i + 1, done: !!on.opened[i] })) ?? [];
  }, [log]);
  useLayoutEffect(() => engine?.setStops(stops), [engine, stops]);
  return useCallback((id) => stops.find((s) => s.subject === subject && s.stack === id)?.n, [stops, subject]);
}
