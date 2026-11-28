# Task: make card identity tooling, not discipline (T1, T2, T3, T5)

Read: `docs/adr/0016-*.md` (the rules this enforces), `CONTEXT.md`, `research/atlas/PLAN.md` § Milestone,
`trellis/cards.py` (`replaces:` exists), `trellis/snapshot.py`, `trellis/anki.py`, `trellis/cli.py` (house style for
subcommands), `scripts/anki_archive.py` (today's archive tool — reuse its logic), `tests/fake_anki.py`,
`tests/conftest.py`.

## T1 — the card ledger
- `cards.lock` at the repo root, committed, one line per card id ever built, sorted: `<id>\t<domain>\t<status>\t<note>`
  where status is `live`, `retired` (note = reason) or `replaced` (note = the id that replaces it). Plain text so git
  diffs read well.
- `trellis ids --update`: add every live tracked card id (tracked files only, like `trellis/atlas.py`); mark ids named
  in some card's `replaces:` as replaced; never delete a line.
- `trellis ids --check` (CI): fail when a ledger id that was `live` is missing from the vault and is neither replaced
  (named in some live card's `replaces:`, across all domains — also fix `load_cards`' same-folder-only check by adding
  a cross-domain check here) nor retired; fail when two live cards share an id; print each offence on one line.
- Initialise the ledger from today's tracked cards (status live), then add `retired` lines for nothing — history before
  today is not reconstructed (Chi: past losses are accepted).

## T2 — Anki safety layer
- `trellis retire <id|glob>... --reason TEXT [--dry-run]`: for each card, archive its note(s) in Anki the way
  `scripts/anki_archive.py` does (suspend, move to `📦 其他::归档`, tag `trellis::retired`), then move the card file
  to `research/retired/<domain>/` (tracked, out of the vault) and mark the ledger line `retired`. History stays.
- `trellis.anki.delete_notes(...)`: the only function allowed to call `deleteNotes`; it refuses any note with a review
  (reps > 0 on any card) unless the caller passes `lose_history=True` and a backup path, and it exports the deck with
  scheduling first. Route `scripts/study_plan.py drop_plan_deck` through it (its report notes have no reviews).
- A test fails if any other file under `trellis/` or `scripts/` calls `deleteNotes` directly.

## T3 — moving cards
- `trellis move <id|glob>... --to <domain>[:<node>] [--anki] [--dry-run]`: move card files between leaves and domains
  with ids unchanged; with `:<node>` set `node:`; without it keep `node:` and require that node to exist in the target
  skeleton (or in the target's anki_via view). Refuse a move that would leave a card on an unknown node. `--anki`:
  re-tag the notes' `<domain>::<node path>` tag and move their cards to the deck the target skeleton gives
  (`Skeleton.deck_name`), via AnkiConnect `changeDeck`/`addTags`/`removeTags` only. Readings and drills move with
  `--kind reading|drill`.
- Ledger: update the domain column.

## T5 — documentation of the stable surfaces
`docs/explanation/atlas.md`: the four seams (vault files and the ledger; Anki through `trellis` only; the contract;
the app) and the small changes each allows without rebuilding — add a domain (skeleton + one line in `atlas.yaml`), move
cards (`trellis move`), retire cards (`trellis retire`), replace a card (`replaces:`), add a contract field (additive),
add a view (one component). Link it from `docs/README.md`; add `trellis ids --check` to `docs/reference/checks.md`,
`justfile` `test`, and CI's cheap job. CLI rows in `docs/reference/cli.md`. CONTEXT.md: add the terms **Retired card**
and **Card ledger** in the house format (avoid lists included).

Tests (pytest, fake Anki): ledger update/check cases (delete fails; replaced passes; retired passes; duplicate id
fails); retire archives and never deletes; delete_notes refuses reviewed notes; move keeps ids, re-tags, re-decks,
refuses unknown nodes; the deleteNotes grep test.

Checks: full pytest green, `uv run trellis --all validate` 0 errors, `uv run trellis ids --check` passes on the repo.
Git rule: do not run git add/mv/rm/stash/commit (another session stages and commits; use plain file moves). Do not run
`--anki` against the real collection except `--dry-run`. Another agent is editing card text across published domains
(B8) and a reviewer is reading the Atlas code: do not edit card files or `atlas/`. Do not spawn agents. Report files
changed, test count, the ledger's line count, and the three things you are least sure about.
