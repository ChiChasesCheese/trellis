import type { ComponentType } from "preact";
import { useEffect, useState } from "preact/hooks";
import type { Part, Slot, SlotProps } from "../../kernel/protocol";

type Loaded<S extends Slot> = { id: string; Part: ComponentType<SlotProps[S]> };

/** The chosen part's component. The old one stays until the new one has arrived. */
export function useLoaded<S extends Slot>(parts: Part<S>[], id: string): { Part: ComponentType<SlotProps[S]> | null; id: string; failed: boolean } {
  const asked = parts.find((p) => p.id === id) ?? parts[0]!;
  const part = asked.works && !asked.works() ? (parts.find((p) => p.id === asked.fallback) ?? asked) : asked;
  const [got, setGot] = useState<Loaded<S> | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    setFailed(false);
    part.load().then(
      (m) => live && setGot({ id: part.id, Part: m.default }),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [part]);
  return { Part: got?.Part ?? null, id: got?.id ?? part.id, failed };
}
