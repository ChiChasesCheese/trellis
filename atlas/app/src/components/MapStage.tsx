import type { ComponentType } from "preact";
import { fill, useT } from "../strings";
import type { MapProps } from "./MindMap";
import { Skeleton } from "./States";
import { Strip } from "./Strip";

/** The map with its legend, or what stands for it while its chunk loads or after that failed. */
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
  return (
    <>
      <MapView {...map} />
      <div class="key" aria-hidden="true">
        {([[0, t.keyNone], [1, t.keyLow], [3, t.keyHalf], [5, t.keyAll]] as [number, string][]).map(([l, label]) => (
          <span key={l}>
            <span class="strip" style={`--fill:var(--leaf-${l || 1})`}><i class={l ? "on" : ""} /></span>
            {label}
          </span>
        ))}
        <span><Strip studied={0} cards={0} />{t.keyNoCards}</span>
      </div>
    </>
  );
}
