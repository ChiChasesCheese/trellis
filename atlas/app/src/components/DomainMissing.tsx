import { useEffect } from "preact/hooks";
import type { Arrival } from "../arrival";
import { hrefFor } from "../router";
import { fill, useT } from "../strings";

/** A link to a domain the index does not list: nothing to retry, only the way home. */
export function DomainMissing({ id, arrive }: { id: string; arrive: (a: Arrival) => void }) {
  const t = useT();
  const title = fill(t.domainMissing, { id });
  useEffect(() => arrive({ key: `missing:${id}`, names: [title] }), [id, title, arrive]);
  return (
    <main class="page-error">
      <h1 data-heading>{title}</h1>
      <p>
        <a href={hrefFor({ name: "overview" })}>{t.goHome}</a>
      </p>
    </main>
  );
}
