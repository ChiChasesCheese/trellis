# Task: Atlas app, round 2 — review fixes, cards in every view, end-to-end tests

Read: `research/agents/atlas-frontend.md` (round 1 brief), `atlas/app/README.md`, `.interface-design/system.md`,
`research/atlas/CONTRACT.md`. Load the skills `interface-design` and `ui-ux-pro-max`. The prototype
`sources/local/plan/atlas-samples/atlas.html` already does the card-level views Chi asked for — reuse its behaviour.

## Chi's request
The mind map and the tree table go down to single cards: a leaf unfolds into its cards (label = the bold title at the
start of the question, else the first line of plain text, ≤ 36 chars); clicking a card opens it whole in the reading
pane (path, front, "看背面", previous / next within the leaf, back to the leaf). A toggle in the toolbar hides the card
level. Deep link `#/d/<id>/c/<card id>`.

## Review findings to fix (numbers from the round-1 code review)
- 7 Sanitising: forbid `image`, `use`, `foreignObject`, form controls (`button input textarea select option`), `audio`,
  `video`, `iframe`, `object`, `embed`; drop `id`, `name`, `class`, `style` attributes from card HTML (hook); allowlist
  tags instead of `USE_PROFILES`; for external data also forbid all URLs in `href`/`src`. Tests for each, including
  `<svg><image href=…>` with external data and a card that tries to cover the UI.
- 8 MindMap: a stable empty set (no new object per render); `fit()` only when the domain or fold depth changes, never on
  select; keep folds the user toggled inside markmap (sync through its events) so a re-render does not undo them.
- 9 Cards: load cards only when a leaf (or a node with its own cards) is opened or the card level is shown; prefer
  `d/<id>/cards/<branch>.jsonl` when the index lists per-branch files (the backend will add them; fall back to the
  whole `cards.jsonl`); cache per file.
- 12 `site.sort: "skeleton"` maps to the order sort; type `Site.sort` accordingly.
- 15 Reading links: only `http:`/`https:` URLs become links; others render as text.
- 17 Strings: move every UI string into `src/strings.ts` keyed by `site.lang` (`zh`, `en`; zh is today's text, en a
  plain translation); thresholds in explanations come from `site.thresholds`; the fallback title comes from `site.title`
  only; an `expand_depth` outside the select's options is added as an option.
- 18 Search: also matches card question titles once cards are loaded; "没有找到" (strings) when nothing matches; a
  `site.json`/`index.json` that is HTML (wrong content type or `<` first) fails fast with a clear message, no retries.
- The "核心" badge in the NextPanel ready list wraps one character per line — fix the column.
- Present: keep working with the card level; ← → still walk top-level branches.

## End-to-end tests (F2)
Playwright (`@playwright/test`, chromium only) under `atlas/app/e2e/`, run against `pnpm build` + `pnpm preview` on
the committed fixture data (`tests/fixtures/atlas/data` copied into `dist/atlas-data` by a script), `retries: 0`:
overview → sort → open domain → map → unfold a leaf to cards → open a card → flip → next → table view → search →
present (← → Esc) → deep link reload → dark mode → 390×844 (table default) → external `?data=` banner → the hostile
fixture card leaves no `script`/`on*`/`javascript:` in the DOM. `pnpm e2e` script; add the e2e job to
`.github/workflows/atlas.yml` before the deploy step (the workflow file exists locally, uncommitted — edit it in place).

## Checks
`pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm size` (≤150 kB gzip first route), `pnpm e2e` — all green. Visual check
at 1440×900 and 390×844, light and dark, with the real local export (`uv run trellis export --out
atlas/app/public/atlas-data`), on domain `sysdesign`. Update `atlas/app/README.md`.
Do not touch the Python package, the vault, `tests/` at the repo root, or Anki; no git add/mv/rm/stash/commit; do not
spawn agents. Report: what changed per item, test counts (unit, e2e), sizes, screenshots taken, remaining rough edges.
