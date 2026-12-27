import type { ComponentChildren } from "preact";
import { useL } from "../../kernel/hooks";

/** Before and after, side by side, named under each. */
export function Pair({ before, after }: { before: ComponentChildren; after: ComponentChildren }) {
  const l = useL();
  return (
    <div class="making-pair">
      <figure>{before}<figcaption>{l("原来", "Before")}</figcaption></figure>
      <figure>{after}<figcaption>{l("现在", "Now")}</figcaption></figure>
    </div>
  );
}
