# Task: build the Atlas app (frontend half)

Read first: `docs/adr/0015-*.md` (stack and rules), `research/atlas/CONTRACT.md` (the data you read), `research/atlas/PLAN.md`
§ What the page does and § Review round 1, `.interface-design/system.md` (the design system — follow it exactly),
`CONTEXT.md` § The Atlas, and the working prototype `sources/local/plan/atlas-samples/atlas.html` (its behaviour and
look are the starting point; its code is not — rebuild it as components). Load the skills `interface-design` and
`ui-ux-pro-max` with the Skill tool and follow them (interface-design's checkpoint before each component; ui-ux-pro-max's
priority table and pre-delivery checklist).

## Where and with what
`atlas/app/` (own `package.json`; Node via mise 24, pnpm). Vite + TypeScript (strict) + Preact. Dependencies, nothing
else without a reason written in the README: `preact`, `markmap-view` (lazy-loaded for the map view only), `marked`,
`dompurify`, `@fontsource/ibm-plex-sans`, `@fontsource/jetbrains-mono`; dev: `vite`, `@preact/preset-vite`,
`typescript`, `vitest`, `jsdom`, `@testing-library/preact`, `ajv`. No chart library, no 3D, no CSS framework: CSS
custom properties from system.md in one tokens file, CSS modules or plain CSS per component.

## Data
- One data URL, default `./atlas-data/`; `?data=` accepted only same-origin, else show a banner "正在显示外部数据" and
  render titles as text. A loader module fetches `site.json`, `index.json`, `daily.json`, then `d/<id>.json` on demand
  and `d/<id>/cards.jsonl` on demand; retries twice; refuses an unknown schema major with a clear message.
- Types in `src/contract.ts` mirror the schemas; new fields from CONTRACT.md are optional until the backend ships them.
- During development use the real local export: `uv run trellis export --out atlas/app/public/atlas-data` (gitignore
  that folder). Tests use `tests/fixtures/atlas/` at the repo root (another agent is generating it now; until it exists,
  write tests against a tiny fixture you make in `atlas/app/src/__fixtures__/` and switch when it lands).
- All card HTML goes through DOMPurify (SVG profile on) after marked; a CSP meta tag (`default-src 'self'; script-src
  'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:`). Mermaid fences: render as code; lazy mermaid
  rendering is a later round.

## Views and components (system.md § Components)
Routes (hash): `#/` overview (one-line totals, catalogue as a sortable table: domain, strip, studied/cards, hold, weak
and ready counts; 26-week SVG heatmap), `#/d/<id>` domain (catalogue rail, MindMap ⇄ TreeTable, ReadingPane, NextPanel
when `site.show_next`), `#/d/<id>/n/<node>` deep link to a node, `#/present/<id>` (full-screen walk of top-level
branches; ← → / swipe; Esc exits). Sort and expand depth default from `site.json`; theme follows the system with a
toggle. ≤700 px: TreeTable is the default view. Empty states: no snapshot ("还没有学习数据" and the map still works), a
node with no cards, a domain with no cards. Error state for a failed fetch with a retry button.

## Tests and checks (all must pass)
- `pnpm test` (vitest + jsdom): loader (major check, same-origin rule, retry), level/strip maths (boundaries 0, 1/4,
  1/2, 3/4, all; tick budget), sorting, tree folding to depth, search hits unfold ancestors by tree path (ids need not
  share prefixes), sanitising (hostile fixture card: no `script`, no `on*`, no `javascript:` survives; inline SVG
  stays), each view renders from the fixture, NextPanel hidden when `show_next` false, no-snapshot state.
- `pnpm typecheck`, `pnpm build` (base path configurable: `VITE_BASE=/trellis/`), and `pnpm size` — a script that fails
  when the initial route's JS exceeds 150 kB gzip (the map chunk is separate).
- Visual check with Playwright MCP or a local browser at 1440×900 and 390×844, light and dark; fix what looks broken.
- `atlas/app/README.md`: how to run against your own export (three commands), the component list, the data contract
  link. No marketing prose.

Do not touch the Python package, the vault or Anki; do not commit; do not spawn agents. Report: component list,
test count, bundle sizes, screenshots taken (paths), and the five rough edges you know of.
