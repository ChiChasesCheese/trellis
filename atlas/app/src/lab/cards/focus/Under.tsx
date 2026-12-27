/** what a hand leaves when it squares a stack: never quite true. Fixed, so a sheet does not move when it is shown again. */
const ASIDE = [0, 3, -2, 4, 1, -3, 2, 5, -1, 3, 0, 4];

/** The cards still to come, as the edges of the sheets under this one. The number is said in words above the question. */
export function Under({ left }: { left: number }) {
  return (
    <div class="focus-under" aria-hidden="true">
      {ASIDE.slice(0, Math.max(0, left)).map((x, k) => <i key={k} style={{ transform: `translate(${x}px, calc(var(--edge) * ${k + 1}))`, zIndex: -k }} />)}
    </div>
  );
}
