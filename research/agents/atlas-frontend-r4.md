# Task: Atlas app, round 4 — the formal design review's findings

A formal `interface-design:design-review` pass on the live site returned **not approved**. Screenshots:
`/Users/chiserver/sessions/trellis/.playwright-mcp/rv-*.png`. Read `.interface-design/system.md`, `atlas/app/README.md`,
`research/atlas/CONTRACT.md`, and load the skills `interface-design` and `ui-ux-pro-max`. Fix in this order.

## Blockers
1. **Search is a results list, not a re-drawn tree.** Today a query re-opens the tree around every hit: in the map the
   view lands on a huge, label-less region; in the table ~60 hits spread over thousands of pixels with no count and no
   highlight. New behaviour, both views and both widths: while the query is non-empty, the stage shows a results list
   instead of the map/table — first line "N 处" (strings.ts, zh/en), then one row per hit: nodes first (title with the
   matched text in `<mark>`, the node's path in faint text, its strip and studied/cards), then cards (label with
   `<mark>`, the leaf's path). Keyboard: ↑/↓ move, Enter opens, Esc clears. Clicking a node row selects it; a card row
   opens the card (`#/d/<id>/c/<card>`); either clears the query, so the tree returns with the choice framed (item 2).
   The search no longer changes the tree's open set. "没有找到" stays. Cap the list at 200 rows with "还有 N 处未列出".
2. **Framing a selection.** On a link or a selection that the user did not make by clicking on the map itself (deep
   link, a search result, a card's 回到 link, ← → in the card view), open the path and frame: the selected node, its
   parent and its siblings in view (their `state.rect` in markmap's layout space), at a scale ≤ 1 and ≥ 0.8; if the
   siblings do not fit at 0.8, frame the node and its parent only. Use the zoom behaviour's own `scaleTo` then
   `translateTo` (no transition fight; see `frame()` in MindMap.tsx and its comments). A card is framed with its leaf
   and its sibling cards. Never clip the framed labels at the stage edge. The selected node gets a visible mark that does
   not depend on colour alone (e.g. a `--well` background and the existing underline). Dark mode: map connector lines
   must stay visible (raise their stroke opacity in dark; ≥ 3:1 against the stock).

## Should-fix
3. **Strip in phone table rows**: at ≤700px each node row shows a compact strip under its title (as the catalogue does).
4. **Light `--faint`** fails contrast (3.2:1 on stock): darken to ≥ 4.5:1 on both stock and card (about #6F767D); check
   every use still reads as the meta tier. Update system.md's token line.
5. **Phone hit areas**: toolbar controls (地图/目录, depth select, 卡片) and breadcrumb links ≥ 44px tall at ≤700px.
6. **Toolbar wrap**: the map legend moves into the map's bottom-left corner (absolute, inside the stage, aria-hidden as
   today), so the toolbar stays one line at 1440 with the pane open; at 390 the toolbar may wrap once but no control
   sits alone on a line.
7. **Overview focal tier**: the 可开始 column reads as the action — ink colour, header 可以开始 with a one-line title
   attribute explaining it; rows get a hover well and a pointer; the whole row is the link (keyboard-reachable once).

## Notes (do if cheap)
- Loading: a skeleton of three ghost rows instead of the bare 正在读取.
- Present: stage type and ticks scaled ~1.5× at ≥1200px.
- Mobile map labels ≥ 11px.
- An empty branch row (0/0) gets a title attribute: 这一支还没有卡.

Out of scope (needs a contract change and the owner's decision): per-card studied state in card rows.

## Tests and checks
Unit tests for the results list (count, `<mark>`, keyboard, clicking clears the query and selects), framing (a pure
function computing the frame from rects: siblings fit / do not fit / scale bounds), the overview row link. E2E: search
in map view shows the list and opening a hit frames it (node inside the stage, scale ≥ 0.8); a deep link to a node and
to a card frames them with the parent label fully inside the stage; phone: toolbar controls ≥ 44px, strip in rows.
`pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm size` (≤150 kB first route), `pnpm e2e` 3× (`--repeat-each 3`).
Then the real check with a fresh export (`uv run trellis export --out atlas/app/public/atlas-data` from the repo root,
`pnpm build`, preview on a free port; only one preview at a time — stop it before `pnpm e2e`): screenshots at 1440×900
and 390×844, light and dark, of search 幂等 in 系统设计 (map and table), `#/d/kafka/n/core.replication-isr`,
`#/d/llm-inference/c/li-compiler-pipeline-pipeline-stages`, the overview, under `.playwright-mcp/r4-*.png`.
Update `atlas/app/README.md`. Do not touch `trellis/`, `tests/` at the repo root, the vault or Anki; no git
add/mv/rm/stash/commit; do not spawn agents. Report per item, test counts, sizes, the screenshots, rough edges.
