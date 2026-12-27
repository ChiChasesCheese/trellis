# Atlas data contract — v1

The files `trellis export` writes into `atlas-data/`, and the only thing the app reads. **The JSON schemas are
authoritative**: `trellis/atlas_schema/*.schema.json`, shipped beside the data as `atlas-data/schema/`. This page
explains them; where it and a schema differ, the schema wins. ADR 0015 holds the rules: changes within a major are
additive; a breaking change bumps the major, and the app refuses a major it does not know.

## Any producer, not only `trellis export`

Every JSON document carries `"schema": "trellis.<kind>/<major>"` with that literal `trellis.` prefix, and each line
of a card file does too. The smallest valid export is the committed fixture `tests/fixtures/atlas/data/` (three
domains); copy its shapes.

| File | Needed | What |
|---|---|---|
| `index.json` (`trellis.index/1`) | yes, at start | every domain: id, title, cards, studied, reach, hold, leaves (leaf count), flag counts; `reach_definition` (a sentence, kept for agents that read only this file) |
| `daily.json` (`trellis.daily/1`) | yes, at start | reviews per day, the last 26 weeks |
| `site.json` (`trellis.site/1`) | no (404 → defaults) | title, language, display settings, thresholds, definitions |
| `d/<id>.json` (`trellis.domain/1`) | per domain opened | the tree: each node's `parent` (null at the top), counts, `flags`, `readings` (title + url), plus the fields below |
| `d/<id>/cards.jsonl` (`trellis.card/1` per line) | when a card is shown, unless the files below exist | every card: id, node, type, `step` (study order in its node, or null), label, q, a, tags |
| `d/<id>/cards/<branch>.jsonl`, `where.json`, `find.json` | optional | per-branch card files, card → branch, and the list search reads (see below) |
| `d/<id>.md`, `history.json`, `llms.txt` | no | for agents and people; the app does not read them |

`flags` on a node, in this order when present: `weak`, `uncovered` (a leaf with no card), `sealed`, `settling` (weak,
but its newest cards are not yet reviewed); a producer may add others, which the app ignores. Definitions of weak,
sealed and ready are in `site.json`. A data folder on another
origin (`?data=https://…`) must allow cross-origin `GET` (CORS) for these files.

## What 2026-11-28 added (all additive, majors stay `/1`)

## site.json (new, `trellis.site/1`)
```json
{"schema":"trellis.site/1","title":"Trellis","lang":"zh","expand_depth":2,"sort":"studied","show_next":true,
 "tagline":"one muted sentence under the overview total (optional: the key is absent when `atlas.yaml` has none)",
 "generated_at":"…","snapshot_date":"2026-11-28"|null,
 "thresholds":{"mature_days":21,"weak_below":0.55,"seals_at":0.45,"min_seen":3},
 "definitions":{"reach":"…","hold":"…","weak":"…","ready":"…","sealed":"…"},
 "schemas":{"index":1,"domain":1,"card":1,"daily":1,"history":1,"site":1}}
```
From `atlas.yaml` `site:` (title, expand_depth, sort, show_next, tagline; defaults as above, the tagline empty and then left out of the file) and `trellis/hold.py` constants.

Optional, each left out unless written: `author` `{name, url?}`, `about` `{zh?, en?}`, `links` `[{label: {zh?, en?}, url, kind?: "source"}]`
(the `source` link is also in the page header). URLs are http(s). The export refuses anything else, and the app checks again,
because `?data=` may name anyone's folder: it drops wrong types, and for a foreign folder shows the text without any link.
Definitions are one Chinese sentence each (no filler); `hold` says it is a proxy from review intervals, not measured recall.
Their numbers (21 days, 3 cards, 0.55, 0.45) are formatted from the constants in `trellis/hold.py`, never typed twice.

## Snapshot (per node, additive)
`judged`: cards with a verdict (taken or slipped); `due`: cards due today or overdue. Both aggregates, omitted when 0.
`seen` (2026-11-28, ADR 0017): the ids of the node's own cards studied at least once by the Snapshot's date, sorted,
omitted when none; the file says `"per_card": true` when its nodes carry it (older Snapshots do not).

## d/<domain>.json nodes (additive)
`judged`, `due`, `bearing` (nodes reaching it through `requires` on the published skeleton), `ready` (bool),
`sealed_by` (ids of unheld prerequisites), `required_by` (ids that list it in `requires`), `seen` (optional: the
node's own published cards studied by the Snapshot's date; `null` or absent when the Snapshot does not say, so a
reader shows no per-card state rather than "not studied").
**ready** = leaf, `cards > 0`, `studied == 0`, not sealed, and every `requires` target has `hold >= seals_at`
(a prerequisite with no hold does not hold). **sealed** is decided in the export alone, from the exported `hold` of each
prerequisite and `seals_at`: `sealed_by` lists the prerequisites with a hold below the bar (none without a hold), and a
leaf with a non-empty `sealed_by` carries the flag `sealed`. A flag `sealed` in a Snapshot is ignored (the Snapshot no
longer writes it), and no node is ever both `ready` and sealed (the export fails if one would be).

## d/<domain>.json (round 2, additive)
`snapshot_date` is null for a domain the Snapshot has no entry for (the file-level date of the others).
`card_files`: `{top-level branch id: "d/<domain>/cards/<branch id>.jsonl"}`, one file per top-level branch that has cards,
for the app to fetch a branch at a time; `d/<domain>/cards.jsonl` still holds every card (agents read that one).
`card_where`: `"d/<domain>/cards/where.json"` (`trellis.card-where/1`, `{"cards": {card id: branch id}}`), so a link to
one card fetches that card's branch file and nothing else; null when the domain has no branch files.
`card_find`: `"d/<domain>/cards/find.json"` (`trellis.card-find/1`, `{"cards": [[card id, node id, label], ...]}`), what
search reads before any card file. Each card line also carries `label` (the bold title it opens with, else its first
line of text, at most 36 characters), so the app, search and agents name a card the same way.

## d/<domain>.json `next` (new)
```json
{"weak":[{"id","hold","judged","bearing","urgency"}],   // assess().weaknesses() order, top 5
 "ready":[{"id","core"}],                               // core first, then skeleton order, top 5
 "sealed":<count>, "uncovered":<count>}
```

## index.json domains (additive)
`due`, `weak_count`, `ready_count`, `sealed_count`, `uncovered_count`.

## cards.jsonl
`q`/`a` are sanitised at export (nh3): allowed tags = common text and table tags, `pre/code`, `details/summary`, `img`
(http(s) or relative src only), and inline SVG (`svg g path rect circle ellipse line polyline polygon text tspan defs
marker title desc`) with presentational attributes; no `script`, `style`, `foreignObject`, `iframe`, event handlers,
`javascript:`/`data:` URLs. Entities are decoded by the sanitiser, so `java&#115;cript:` in `href` or `src` is the scheme it
spells and is dropped; a link destination written in Markdown (`[x](url)`, `[x]: url`) with such a scheme becomes `#`.
Code is found with a Markdown tokeniser (markdown-it-py): fences, indented blocks and code spans are published as written
(a renderer shows them as text), and anything the tokeniser parses as HTML, including a fence or backticks inside an HTML
block, is sanitised. Obsidian links (`[[x]]`) are rewritten outside code only. Mermaid fences stay as fenced code (the app renders them lazily). `tags` pass an allowlist
of prefixes (topic/list tags such as `榜单::`, `必读`, `trellis::core`); everything else is dropped.

## daily.json
Only the last 26 weeks (182 days) ending at the snapshot date. The counts are reviews of published cards only (their own
notes, the notes built on them by `from::` tag or the test-question sha1 rule, and the same for the cards they replace),
per Anki day (starting 4 a.m.), read by `trellis snapshot` from the review log; reviews of other decks are not in it.

## Guarantees
- Export is deterministic: two runs on one commit give identical bytes (`generated_at` = HEAD commit time).
- With no snapshot, every learning field is null/absent and `site.snapshot_date` is null; the app shows the map without
  progress ("还没有学习数据").
- When `~/.config/trellis/private_terms.txt` exists, export scans every file with `private_guard`'s pattern *before
  writing any* and fails on a hit (the term is never printed, nothing is written, an earlier export is kept).
  `trellis export --require-scan` also fails when the list is missing; `scripts/atlas_daily.py` uses it.
  Where the scan runs: private material reaches git only through the commit-time `private_guard` hook (pre-commit and
  pre-push), which scans what is committed. CI has no term list, so it exports content that the hook has already
  scanned; it does not scan, and must not use `--require-scan`.
- The export refuses an `--out` that is the repository, a folder holding it, the home folder or `/`, and a folder that
  has files but no `site.json` (not an earlier export).
- `atlas.yaml` may list `deny_words:`; one found in published titles, summaries, card text or reading titles fails the
  export. `export --check` also reports company words (folders under `companies_from` and the aliases) found there, per
  domain, with counts and the first ids: a report only, since the subject itself can be legitimate.
- Fixtures: `tests/fixtures/atlas/` is generated by `scripts/atlas_fixture.py` (a 3-domain synthetic skeleton + a
  synthetic snapshot, including a weak leaf, a sealed leaf, a ready leaf, an uncovered leaf, a card with inline SVG, one
  with a mermaid fence, and one with hostile HTML that must come out clean). pytest validates every fixture file against
  its schema (jsonschema); the app's tests validate the same files with ajv.
