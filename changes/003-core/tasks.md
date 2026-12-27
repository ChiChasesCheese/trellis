# 003: tasks

- [x] T1 Record the help text and a built deck; tests for CO-1 to CO-5. (CO-1 help text in `tests/fixtures/cli-help.txt`, CO-2 test, CO-4 notes of the fixture skeleton in `tests/fixtures/build/golden-notes.json`, CO-3 size test in `tests/test_architecture.py`, CO-5 in `tests/test_frontmatter.py` and `tests/test_frontmatter_readers.py`.) Check: `pytest -k "CO_"`
- [x] T2 `trellis/cli/`. Check: `pytest -k "CO_1 or CO_2"`
- [x] T3 `trellis/render/`, the CSS file. Check: `pytest -k CO_4`, all decks compared
- [x] T4 `trellis/frontmatter.py`, one batching helper in `trellis/anki.py`, dead names deleted. Check: `pytest -k CO_5`
- [x] T5 Independent review (findings and outcomes below). Checks seen: pytest 609 passed, 3 red (only the planner scripts), ruff clean, same.sh one difference (dist/kafka.apkg stamp), decks 31,886 equal
- [x] T6 The 15 functions over 80 lines say their steps by name; branches that cannot happen and code nothing reaches go. Check: `pytest -k CO_6`, all scenarios and decks compared
- [ ] T7 Independent review of T6 and of the whole back end

### T5 findings and outcomes

1. Behaviour of the CLI held by no test. FIXED: `tests/test_cli_behaviour.py` (19 tests); every one of the ten mutations named was
   repeated and is killed (exit code of `--all`, `needs a single domain`, `build --all -o`, `multiple domains found`,
   `build --lang` of the own language, `nothing imported`, `ids --against 000`, `export --check` exit code, `--anki-url` reaching the
   client, `would be retired`); the url is also checked end to end for anki-align, snapshot, retire and move.
2. Render and note-type mutations survive. FIXED: `golden-package.json` (replaces `golden-notes.json`) also holds the deck ids, the model
   ids, field names, templates and a hash of the style sheet, for a third fixture skeleton that folds nothing; two new fixture cards
   cross `PHRASE_MAX`, `CODE_COLUMNS`, nest a list and put a wikilink in a question. It was recorded from the code of commit de8809bab
   (before the split), not from the current code. Mutations killed: `stable_id` 8 to 7 digits, `PHRASE_MAX` 24 to 30, `CODE_COLUMNS` 44
   to 40, no `nested_indent`, wikilinks rendered in questions.
3. Integer `order=` per command. PARTLY: the numbers stay, because `trellis --help` lists the commands in an order that is neither
   alphabetical nor by module, and CO-1 pins it; a name list in one place would be the second place that lists commands. What went
   wrong in practice was a number or a name used twice: `command.collect` now raises for both, the literal 29 is gone from the test,
   and the spec and design say that the help fixture is recorded again when a command is added.
4. `trellis --help` loaded `trellis.anki`. FIXED, but the premise is half true: the old `cli.py` imported `trellis.anki` at the top too
   (`from .anki import DEFAULT_URL`); the new one is lighter than that. `--anki-url` has no default in the parser now
   (`common.add_anki_url`); `common.anki_call` reads `DEFAULT_URL` when Anki is reached. A test holds that `build_parser()` does not
   load `trellis.anki`. `trellis.exam_points` comes in through `build` -> `kp_footer`, as before the split.
5. Stale docs. FIXED: AGENTS.md (`NOTE_FIELDS` is in `trellis/render/note_types.py`), design.md. Not mine, listed in the report:
   `research/hello-interview/render_check.py`, `research/hello-interview/phrase_todo.py`, and the `_mermaid_svg` one-liners in three
   task files under `research/`.
6. Edges of the front matter reader. SAID, TESTED: written in the spec of CO-5; new tests for (4) `items_of` and `_read_section_file`
   on a block that never closes, and (5) `trellis move` printing `<file>: unterminated frontmatter`.
7. Batch size and memory. `BATCH` 100 and the batched `sequence_new` stay (one helper, results the same): tests now hold the slice
   sizes (100, 100, 50), that the url is passed on only when given, and the count `PositionsLocked` reports. The memory point was right:
   `reviews_of` held the whole log; it is a generator of (card id, entries) now, as `snapshot.review_log` used to stream (test: nothing
   is asked until it is read, one request per batch).
8. Nits. FIXED: the stray comment in `decks.py`, `sys.NoReturn` -> `typing.NoReturn`, the command machinery moved from `common.py` to
   `command.py`, the long lines in `build.py` and `render/` (the 140-column ones left in `english.py`, `atlas_serve.py`, `skeleton.py`,
   `export.py`, `ledger.py`, `plan.py`, `kp_footer.py` are not in this change's files).
9. A test writes `proposals/leetcode.seed.prompt.md`. NOT REPRODUCED: after the full suite (twice, with and without the order of
   the files changed) `git status` is clean; `test_adopt_anki.py` and `test_adopt.py` write into a `tmp_path` root.
   Note for the next reviewer: a mutation that is undone within the same second and with the same file size leaves a stale `.pyc`
   (python compares time and size); `test_CO_1` was red for that reason in this worktree until the `__pycache__` folders were removed.

### T6 what came out

- One function over 80 lines is left, `kit/build_report_html.py:run`, a page of HTML. Shared now: the reader of an agent's fenced JSON (`trellis/answers.py`, six copies before) and
  the flow of `triage.accept` and `accept_corpus`.
- **Fewer lines was a goal and was not reached**: the files that were cut grew by about 190 lines, for the names and signatures of the steps.
- 72 commands replayed on the merged branch and all decks built: 31,886 fingerprints equal; the commands differ as in run 5, and `company-deal` too. The recorded config already
  names a company branch, which the old committed code ignored and the new code deals (the port in 002). Without that entry the three sprint deck commands are byte for byte the same.
- Known and kept: `plan.essence_cards` breaks ties between equal weights by hash order, so a tie can pick another card on another run.

### T7 findings and outcomes

Review of the library (`review-backend.json`, key `library`). Every finding was checked first; all were right.

1. Plan card value (no points) differed in the last bit. FIXED: one `sum()` per topic again (`_topic_card_values`); test
   `test_a_card_value_is_its_exact_share_of_the_topic_weight` (ten cards of 0.1, compared unrounded) failed before.
2. `trellis move` stopped for an unrelated file with an unclosed block. FIXED: `items_of` keeps such a file with its error
   (`Item.error`); only a move that selects it fails. CO-5 says so. Tests: the CLI test and the `items_of` test, both red before.
3. `ingest` showed a traceback for an unclosed section file. FIXED: `_read_section_file` raises `IngestError`; the test runs the
   command line and expects exactly one `error:` line (red before).
4. No test that `export` scans with the term list. FIXED: a test points `private_terms.TERMS` at a temporary file (hit, no file,
   `require_scan` without the file). Mutation `return None` in `load_private_pattern`: killed.
5. Surviving mutations. Each got a test, then the mutation was repeated (pycache cleared) and was killed:
   (1) leaf order in `_leaf_queues`; (2) several cards and notes in `archive_notes` (three mutations); (3) `weakest` in `_traces`;
   (4) both `studied` clamps, `if d in history`, `node.is_leaf and sealed`; (5) cases in the node check, the `also_nodes` exemption;
   (6) duplicate top-level order, both `.strip()` of titles; (7) `cap = 8 if args.domain`; (8) topic curve by weight per card;
   (10) closing fence followed by blank lines; (11) bare `<obsidian://...>`; (12) `_teachers` by primary point.
   (9) The coverage boundary `>=` got a test (exactly 70%, killed). SKIPPED as pure display caps: the `[:6]` and `[:8]` caps of the
   validate warnings and `suspect[:5]` in build.
6. Nits. FIXED: docstring of `export()`; one constant for a card's later points (`points.SECONDARY_POINT`; `exam_points.SECONDARY`
   is gone, `planner/model/exam.py` imports the other); the comment in `render/note_types.py` names
   `planner.apply.note_fields.match_note_fields`; trim list (a) `args.all` instead of `getattr`, (b) one `import subprocess` in
   `cli/atlas.py`, (c) imports of `adopt.py` at the top, (e) `kp_footer.py` imports `exam_points` only.
   NOT DONE: the `load_extra_related` nit (a separate feature, listed in the report: CO-4 holds only without the local file), the
   trim items (d) (kept on purpose, seven tests patch it) and (f) (the constant, done above).

Proof: 766 tests, ruff and `check_spec_ids.py` pass. `same.sh` on the 15 scenarios: only `cli-push.files` (the apkg hash) and
`report` (PL-5's announced line) differ; `decks.py` 31,886 fingerprints equal to `decks-old.json`.
