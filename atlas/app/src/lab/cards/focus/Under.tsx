import type { Grade } from "../../kernel/journal";

/** what a hand leaves when it squares a stack: never quite true. Fixed, so a sheet does not move when it is shown again. */
const ASIDE = [0, 3, -2, 4, 1, -3, 2, 5, -1, 3, 0, 4];

/** The cards still to come, as the edges of the sheets under this one; one that has been marked shows it on its edge. The
 * band at the top says the same in words. */
export function Under({ left }: { left: (Grade | null)[] }) {
  return (
    <div class="focus-under" aria-hidden="true">
      {ASIDE.slice(0, left.length).map((x, k) => <i key={k} class={left[k] ? `is-${left[k]}` : undefined} style={{ transform: `translate(${x}px, calc(var(--edge) * ${k + 1}))`, zIndex: -k }} />)}
    </div>
  );
}
