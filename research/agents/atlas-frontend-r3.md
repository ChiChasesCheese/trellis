# Task: Atlas app, round 3 — card lists from the find index, bodies on demand

Read `atlas/app/README.md`, `research/atlas/CONTRACT.md` (card_files, card_where, card_find, label),
`.interface-design/system.md`, and `atlas/app/src/{cardstore.ts,cards.ts,loader.ts,tree.ts}`,
`components/{DomainPage,MindMap,TreeTable,ReadingPane,CardStack,CardView}.tsx`.

## Why
Card rows (the card level in the map and the table, and search hits) only need a card's id, node and label, but today a
row appears only after its whole top-level branch file is read: 1–3 MB per branch in 系统设计, and a common search term
opens every branch, which reads the whole 8.5 MB domain. `find.json` already holds [id, node, label] for every card
(135 kB gzip for 系统设计).

## What to build
- The card store keeps two layers: the **list** (from `find.json`, one read per domain, on the first need) and the
  **bodies** (branch files, as today). A body replaces its list entry once read.
- Card rows in the map and the table, and search, use the list. Unfolding a leaf or searching reads `find.json` only
  (when the domain doc has `card_find`; otherwise the old per-branch path stays, for older exports).
- A body is read only when a card's content is shown: the reading pane's card stack for the selected node, an opened
  card (`#/d/<id>/c/<card>` via `card_where`), present mode if it shows cards. The pane shows its loading line while a
  body is on its way; rows never wait for bodies.
- `cl.state` for rows reflects the list's state; the pane/card view use the body's state. Keep `complete` semantics for
  "this card id does not exist".
- Keep every current behaviour and test passing (adjust tests that asserted which files are read: the new expectation
  is find.json for rows and search, the branch file only when a card or a node's stack is shown).

## Tests
Unit: rows from the list with no branch file read; opening a card reads its branch file; a body replaces the stub;
an export without `card_find` still works (fixture copy without it). E2E (atlas/app/e2e, reduced motion already on):
unfold a leaf in the map → requests include find.json, not the branch file; click a card → its branch file is read and
the card shows; search in 系统设计-sized data is not needed — the fixture is enough.

## Checks
`pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm size` (first route ≤150 kB gzip), `pnpm e2e` (run 3× with
`npx playwright test --repeat-each 3` to be sure it is stable). Then a real check: `uv run trellis export --out
atlas/app/public/atlas-data` from the repo root, `pnpm build`, preview on a free port, and with Playwright at 1440×900 and
390×844 open 系统设计, unfold a leaf, search 幂等, open a card: report the bytes transferred for each step
(`performance.getEntriesByType('resource')`). Update `atlas/app/README.md`.
Do not touch `trellis/`, `tests/` at the repo root, the vault or Anki; no git add/mv/rm/stash/commit; do not spawn
agents. Report what changed, test counts, the transfer numbers, and remaining rough edges.
