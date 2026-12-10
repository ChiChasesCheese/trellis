# Task: Atlas app, round 5 — the approved review's should-fix items

A second, independent `interface-design:design-review` of the live site returned **approved**, with five should-fix
items on the phone learner's main path and five notes. Screenshots: `/Users/chiserver/sessions/trellis/.playwright-mcp/rv2-*.png`.
Read `.interface-design/system.md`, `atlas/app/README.md`; load the skills `interface-design` and `ui-ux-pro-max`.

## Should-fix
1. **Phone card/node route** (CardView.tsx, ReadingPane.css): the breadcrumb is one line on a phone (domain › … ›
   node, middle segments ellipsised, no `›` as its own wrapping span) plus one 44px "← 回到地图" row; the pane's
   `min-height: 100dvh` must not leave empty screen under a short card — keep the scroll-to-pane behaviour working
   (it needed that room to reach the top: give the room only while scrolling there, or pad the document end instead).
2. **Reading a card** (CardStack.css, CardView.tsx, MindMap framing): the card's previous / i of n / next bar is
   `position: sticky; bottom: 0` inside the pane (a solid background, a top rule), so a long card (diagram) never needs
   scrolling to move on. Previous/next within the same leaf does not re-pan the map (the leaf and its cards are framed
   already); it re-frames only when the card's node changes.
3. **Present overflow** (Present.css/tsx): a slide lists at most 20 children, then a row "+N 个" in faint text; 24px of
   clearance above the arrow buttons; no hidden inner scroll.
4. **Phone targets** (ReadingPane.css, CardStack.css, Header.css): at ≤700px every link and button in the pane — required-
   by rows, readings, 单独打开, 看背面 — and the header's search box and theme button are ≥ 44px tall.
5. **Phone overview and map** (CatalogueTable.css, MindMap): the 可以开始 count stays on a phone as a second line under
   the domain title in ink ("509 可开始"); the phone map never draws labels below 11px — at that floor it pans instead
   of shrinking further (framing.ts bounds by width; the whole-map fit too).

## Notes (do)
- Headings mixing CJK and Latin do not break mid-word: `word-break: keep-all; line-break: strict` on h1/h2 (base.css),
  checked on "幂等键与只生效一次（Idempotency Keys / Exactly-once Effect）" at 340px.
- The pane header's strip shows its scale visibly when a tick stands for more than one card: a faint "每格约 N 张" after
  it (the pane only; elsewhere the title/aria-label stays).
- At ≥1200px the table's strip column grows (flex) so the signature is not squeezed beside a wide empty name column.
- One muted sentence under the overview total saying what this is, from `site.json` (add an optional `tagline` string to
  the contract: schema `site`, CONTRACT.md, `trellis/export.py` reading `site.tagline` from `atlas.yaml`'s `site:`
  block — the only backend edit allowed this round; keep it additive and tested in `tests/test_atlas_contract.py`).
  Leave the text empty by default; the owner writes it.
- No fade of map connectors on first draw (check `duration` on the initial draw is 0).

## Tests and checks
Unit/component tests for each item where it is logic (present cap, crumb collapse, re-frame only on node change,
tagline optional). E2E: phone card route — breadcrumb one line, the card's top within the first 120px under the
header, no empty screen below a short card (document height minus pane bottom < 100px); sticky card nav visible
without scrolling on the mermaid card at 1440×900 and 390×844; present slide with 69 children shows 20 + "+49 个";
phone overview shows "可开始"; phone targets ≥ 44px. Run `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm size`,
`pnpm e2e`, `npx playwright test --repeat-each 3`, and `E2E_CPU=6 npx playwright test --repeat-each 2` (slow runner).
For the tagline: `uv run --extra dev python -m pytest -q tests/test_atlas_contract.py` from the repo root and regenerate
the fixture with `uv run python scripts/atlas_fixture.py`. Real check: fresh export, build, preview (one at a time),
screenshots under `.playwright-mcp/r5-*.png` of the five items at 1440×900 and 390×844.
Do not touch other `trellis/` code, the vault or Anki; no git add/mv/rm/stash/commit; do not spawn agents. Report per
item, test counts, sizes, screenshots, rough edges.
