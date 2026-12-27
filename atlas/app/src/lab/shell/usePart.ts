import type { ComponentType } from "preact";
import { useEffect, useState } from "preact/hooks";
import type { Part, Slot, SlotProps } from "../kernel/protocol";

const loaded = new Map<string, ComponentType<any>>();

/** The component for a slot, loaded when first chosen. The old part stays on screen until the new one is ready. */
export function usePart<S extends Slot>(parts: Part<S>[], id: string): { Part: ComponentType<SlotProps[S]> | null; id: string; failed: Error | null } {
  const asked = parts.find((p) => p.id === id) ?? parts[0]!;
  const part = asked.works && !asked.works() ? (parts.find((p) => p.id === asked.fallback) ?? parts[0]!) : asked;
  const key = `${part.slot}/${part.id}`;
  const [shown, setShown] = useState<string | null>(loaded.has(key) ? key : null);
  const [failed, setFailed] = useState<Error | null>(null);
  useEffect(() => {
    let live = true;
    setFailed(null);
    if (loaded.has(key)) setShown(key);
    else
      part.load().then(
        (m) => (loaded.set(key, m.default), live && setShown(key)),
        (e: unknown) => live && setFailed(e instanceof Error ? e : new Error(String(e))),
      );
    return () => {
      live = false;
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return { Part: shown ? (loaded.get(shown) as ComponentType<SlotProps[S]>) : null, id: shown?.split("/")[1] ?? part.id, failed };
}
