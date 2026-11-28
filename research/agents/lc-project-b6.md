# Task: LC Project (B6) — sources, duplicates, the 36 missing LLD cards, gaps

Chi (2026-11-28): "LC Project 那个卡你也可以动了，可以补" — the LC Project deck may now be changed and filled in. Earlier he
asked that its internal duplicates be simplified. Rules that bind: AGENTS.md "Deck rules set by Chi in 2026-11" (remove
filler first; no new decks; samples before bulk; nothing in Anki is deleted by a script — archive with
`scripts/anki_archive.py`), ADR 0016 (ids permanent; reviewed notes never deleted; `from::` on derived notes).

Read: `sources/local/audit/card-sources.md` rows 4, 11, 14 (and C), `research/decks/lc-project/` (cards/*.jsonl,
points/, verify/ — committed today by the derived-decks work), `research/agents/derived-decks-in-git.md`, whatever
script builds the `8 LC Project` deck (grep `lcpq` / `lc-project` under `scripts/`), `scripts/anki_refresh.py`,
`scripts/anki_archive.py`, `scripts/card_gallery.py`.

1. **Sources.** Every note in Anki deck `8 LC Project` (2,361 notes, tags `lcpq.*`, all with `id::`) must trace to a
   committed source: a line in `research/decks/lc-project/cards/*.jsonl` (or a vault card for the 212 LLD 先修 cards).
   Report the count that trace and list any that do not, with the reason. Do not change Anki for this item.
2. **Duplicates.** The audit found 71 redundant notes inside `8 LC Project` (identical or near-identical questions;
   `scripts/deck_audit.py` finds them — write its output to a temp folder, not over `sources/local/audit/`). For each
   cluster keep the copy with the most reviews (ties: the older note); archive the others with `scripts/anki_archive.py`
   under the name `lcp-dups` only if the archived copy has **no** reviews; list clusters where more than one copy has
   reviews and leave them. Dry run first; then apply. Remove the archived copies from the source jsonl (or mark them) so
   a rebuild does not bring them back — check how the deck builder reads its data and say what you did.
3. **The 36 LLD cards.** `low-level-design` has 36 tracked card files not in Anki (audit row 11; they are `lcp-*`).
   Check they pass `uv run trellis --domain low-level-design validate` and `scripts/check_card_format.py`, then add them
   with `uv run python scripts/anki_refresh.py --add <id-prefix> low-level-design` (read its usage first; dry run if it
   has one) and `uv run trellis --domain low-level-design anki-align`. They must land in decks that exist today — if a
   new deck would be created, stop and report the deck names instead.
4. **Gaps (report + samples only).** Each LC Project problem has sections (1 题目 · 2 题目理解 · 3 先修 · 4 快刷 ·
   5 综合). List problems missing a section or with a thin one (fewer cards than the median for that section), and
   write at most 10 sample cards that would fill the most important gaps, rendered with `scripts/card_gallery.py -o
   sources/local/plan/lcp-samples.html`. Do not import them — Chi decides from the samples.

Before any Anki write: sync (`{"action":"sync"}`, retry while "Collection lifecycle operation is active") and wait until
AnkiConnect answers. Checks: `uv run trellis --all validate` 0 errors, `uv run --extra dev python -m pytest -q` green,
`uv run trellis ids --check` 0 offences. Git rule: no git add/mv/rm/stash/commit. Do not edit `atlas/`, `trellis/`
(another agent works there) or `tests/`. Never print private terms. Do not spawn agents. Report: per item counts, the
archive name and how to restore, decks the 36 cards went to, the sample page URL
(`http://100.107.177.18:8798/lcp-samples.html`), and the three least certain points.
