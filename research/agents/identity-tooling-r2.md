# Task: identity tooling, round 2 — the review's findings

Read `research/agents/identity-tooling.md` (round 1), `docs/adr/0016-*`, `trellis/ledger.py`, `trellis/restructure.py`,
`trellis/anki.py` (`align`, `delete_notes`), `trellis/cli.py` (`ids`, `retire`, `move`), `tests/test_ids.py`,
`tests/fake_anki.py`, `scripts/anki_archive.py`. Each finding below was reproduced by a reviewer; fix each with a test that
fails before the fix (the reviewer noted the current suite passes on all of them).

1. **align undoes retire.** `anki.align()` moves every card whose node tag names a node and that sits outside that
   node's deck — including retired cards, which go back from `📦 其他::归档` to their leaf deck. Exclude
   `tag:trellis::retired` (and anything already in the archive deck). Test: retire, then align → still archived.
2. **move half-done.** `anki_moves` runs before `rewrite_nodes`, and each plan is validated inside the Anki loop. Compute
   and validate everything (new file texts, every plan's target node and deck) before the first Anki call; then Anki,
   then files, then the ledger. Test: a card file without a `node:` line, `--anki` → nothing in Anki changed.
3. **retire half-done.** `call("sync")` sits between archiving and the file move; a busy collection ("Collection
   lifecycle operation is active") stops it there. Make sync best-effort and last. Write each ledger line right after
   its file moves; let `retire` accept a card whose file is already under `research/retired/` (resume). Record
   `was_suspended` only for cards not already in the archive deck, so a resumed retire does not record its own suspension.
   Tests: sync raising → files moved, ledger retired; resume after a crash mid-loop → completes, restore record correct.
4. **move --anki and special decks.** It always `changeDeck`s to `deck_name(new node)`, pulling cards out of decks a
   daily script put them in (`5 系统设计高频题`, the test decks, `碎片速刷::后备` …) or that `own_decks` / `deck_moves`
   assign. Rule: change a card's deck only when it sits in the deck its old node gives under the old skeleton (that is
   where the build put it); otherwise leave the deck and only re-tag. Use the same deck function the build uses
   (check `build.py` for own-deck cards). Test both branches.
   Also, read-only: the hello-interview dissolve today moved 807 notes with `move --anki` (tags `low-level-design::lld*`,
   `low-level-design::qb::lld*`, `low-level-design::tt::lld*`). Check `sources/local/plan/deepdive.json` and the deck
   presets for whether any of those cards had been in a daily-dealt deck before; report what you find (do not move
   anything back yourself — list card ids and the deck they would belong in).
5. **The ledger guards the vault, not its own history.** Add `trellis ids --check --against REF`: every id in
   `git show REF:cards.lock` must still be in the working `cards.lock` (lines are never deleted). CI: use it with the
   push's parent (`github.event.before`, skipping when it is all zeros) — edit `.github/workflows/ci.yml` and
   `justfile` accordingly. Also scan tracked card files outside `vault/` that carry an `id` (`research/decks/**/cards/`,
   `research/retired/`) — decide per folder and say why in the docstring.
6. **delete_notes and reset cards.** "Reviewed" is `reps > 0` only; a card reset with `forgetCards` keeps its revlog.
   Treat a note as reviewed if any card has reps, lapses, a non-new type, or any revlog entry (`getReviewsOfCards`).

Checks: `uv run --extra dev python -m pytest -q` green, `uv run trellis --all validate` 0 errors,
`uv run trellis ids --check` 0 offences. Docs: `docs/reference/cli.md`, `docs/reference/checks.md`,
`docs/explanation/atlas.md` where behaviour changed. Git rule: no git add/mv/rm/stash/commit. Anki: read-only queries
only (fakes in tests). Do not edit `atlas/` or card files. Do not spawn agents. Report per item, test count, the deck
findings of item 4, and the three least certain points.
