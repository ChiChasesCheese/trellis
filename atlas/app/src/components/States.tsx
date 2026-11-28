import { describeError } from "../loader";
import { fill, useT } from "../strings";

export function Loading({ what }: { what?: string }) {
  const t = useT();
  return (
    <p class="loading" role="status">
      {what ?? t.loading}
    </p>
  );
}

export function ErrorState({ error, retry }: { error: Error; retry: () => void }) {
  const t = useT();
  return (
    <div class="empty" role="alert" style="margin:var(--s4)">
      <p style="margin:0 0 var(--s2)">
        <b>{t.dataFailed}</b>
        {describeError(error, t)}
      </p>
      <button class="btn" onClick={retry}>
        {t.retry}
      </button>
    </div>
  );
}

export function ExternalBanner({ base }: { base: string }) {
  const t = useT();
  return (
    <div class="banner banner--warn" role="alert">
      {fill(t.externalBanner, { base })}
    </div>
  );
}
