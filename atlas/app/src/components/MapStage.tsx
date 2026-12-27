import type { ComponentType } from "preact";
import { fill, useT } from "../strings";
import type { MapProps } from "./MindMap";
import { Skeleton } from "./States";

/** The map, or what stands for it while its chunk loads or after that failed. */
export function MapStage({ MapView, error, ...map }: MapProps & { MapView: ComponentType<MapProps> | null; error: Error | null }) {
  const t = useT();
  // the usual cause is a redeploy that took this build's chunk away, and a failed import stays failed
  if (error)
    return (
      <p class="empty notice">
        {fill(t.mapFailed, { msg: error.message })}{" "}
        <button class="btn" onClick={() => location.reload()}>{t.reload}</button>
      </p>
    );
  if (!MapView) return <Skeleton what={t.loadingMap} />;
  return <MapView {...map} />;
}
