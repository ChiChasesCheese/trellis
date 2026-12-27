import { useEffect, useRef, useState } from "preact/hooks";
import type { ComponentType } from "preact";
import type { MapProps } from "../components/MindMap";

/** The map's chunk, read the first time the map is wanted. It stays for the life of the page. */
export function useMapView(wanted: boolean, card: string | null, cardNode: string | null) {
  const [MapView, setMapView] = useState<ComponentType<MapProps> | null>(null);
  const [error, setError] = useState<Error | null>(null);
  useEffect(() => {
    if (!wanted || MapView) return;
    import("../components/MindMap").then((m) => setMapView(() => m.default), (e) => setError(e instanceof Error ? e : new Error(String(e))));
  }, [wanted, MapView]);
  // a link straight to a card: its leaf is unfolded once the card has loaded, and that one change is refitted
  const linked = useRef(card);
  const [deepFit, setDeepFit] = useState(false);
  useEffect(() => {
    if (linked.current && cardNode && !deepFit) setDeepFit(true);
  }, [cardNode, deepFit]);
  return { MapView, error, deepFit };
}
