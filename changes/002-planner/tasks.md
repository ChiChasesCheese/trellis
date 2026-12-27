# 002: tasks

- [x] T1 Layer tests, red first. Check: `pytest -k PL_1`
- [x] T2 `planner/model`, `planner/inputs`. Depends on 001. Check: `pytest -k "PL_1 or PL_3"`, replay `report`
- [x] T3 `planner/decide`, `planner/report`, `planner/apply`; `run()` goes. Check: `pytest -k PL_2`, replay `daily`, `deep`
- [x] T4 The quick deck: `planner/quick/`. Check: replay of the `quick-*` scenarios
- [x] T4b The test decks (`planner/questions/`), the sprint decks (`planner/apply/sprint_decks.py`), the sweep of `scripts/`. Check: replay `quiz-*`, `tests-*`, `company-*`, `recog-*`, `lcp-*`, `notes-*`, `lc-*`, `diagram-queue`, then all
- [x] T5 The retired decks. Check: `pytest -k PL_4`, replay `daily`
- [ ] T6 Independent review

## Notes from T1 and T2

Bugs found (before this change; not fixed, except where said):

- `scripts/plan_maintain.py` never filled the plan config, so the card list it prints ignored `skip` and `spread`. It now calls
  `system_design.build({})`, the same output as before, with a comment. Passing `config.load()` would be the fix.
- `trellis/exam_points.py` has its own `KP` path (`sources/local/plan/kp`), the same one `planner/inputs/config.py` names. `load()` should take the
  folder, so that `config.py` is the only place. It is in `trellis/`, so not changed here.
- The study day: `streak` and `per_day` cut the day at 4 am in epoch time, `quick_plan.history` in wall-clock time. They agree except on the night
  the clocks change (one hour wide). Now one function, `planner/model/log.py`, in wall-clock time (what Anki does). The only change in behaviour.
- `anki_state` skipped notes tagged `plan::report`; a report note has no `id::` tag, so the test after it already skipped it. Dropped.
- `lean_on_points` (was `apply_exam_points`) reads `teach[kp]` on a defaultdict, which adds an empty entry for a point no card teaches;
  `exam_point_rows` then lists the point as taught. Kept, so the dashboard is the same.
- Dead code removed: `quick_plan.deepen` (no caller), the `prereqs` argument of the sprint's `build` (unused) and the loop that made it,
  `study_plan.CONCEPT_WORDS`'s silent `{}` when `plan_evidence` could not be imported.

Not done in T1/T2 (belongs to the next tasks): `coverage_metrics`, `card_worth`, `exam_point_rows` and `Dealt` are still in `scripts/study_plan.py`
(they are the dashboard's numbers: `report/`); `scripts/plan_sprint.py` keeps `load`, `save`, `report_html` (read, write, HTML);
`scripts/plan_evidence.py` still holds its 125-line `main`; `quick_deck.select` is untouched apart from taking `Inputs`.
`planner/inputs/collection.SYSTEM_DESIGN_DECKS` names the two retired decks until T5.

## Notes from T3 and T5

`run()` is gone. `scripts/study_plan.py` (117 lines) holds the order of the steps and the command line: read (`planner/inputs/today.py`),
`decide` (`planner/decide/today.py`, pure, returns a `Day`), report (`planner/report/page.py`, `dashboard.py`, `svg.py`), apply
(`planner/apply/decks.py`, `presets.py`, `saved.py`). The post-run chain (caps, quiz learning cards, card tests, Atlas) keeps its order and
its "a failure here must not stop the plan" behaviour. `daily_cap.py` and `daily_extra.py` are entry points over `planner`; `deep_dive.py`
and `plan_sprint.py` are gone. PL-2 and PL-4 are in `tests/planner/test_decide.py`.

What the replay shows, all 72 scenarios: 61 identical. The differences, all on purpose or not mine:

- `cli-push.files` (`dist/kafka.apkg`): the hash changes on every run, as in T2.
- `report`, `daily`: stdout loses the `LeetCode 0 new + 0 similar · LLD 0 new ·` start of the reviews line, and `Anki: daily decks rebuilt` loses
  ` (no 今日计划 deck)`. The report page, the dashboard, history.jsonl and state.json are byte for byte the same.
- `daily` files: `last_deal.txt` is no longer written (only the retired carry-over read it). `daily` log: the `trellis build` line is gone (it was
  made by the plan-deck half of `release`); every Anki write, and its order, is the same.
- `extra`: the dry run prints only the reviews line (the LeetCode and low-level design lines are the retired decks').
- `quiz-settle`, `quiz-score`: the daily quiz is retired, and these ran its set by default. `settle`, `score`, `import` and `lint` now need `--set`.
  The recording had 12 answered cards in the quiz deck, which `settle` would have moved to 11 考察题 decks and recorded; they now stay where they are.

Kept on purpose, so that the page stays byte for byte the same (each is one line to drop when you say so):

- The report card still begins its review block with an empty `算法` heading, and `history.jsonl` still has `lc_new`, `lc_similar`, `lld_new`,
  `work_new` (all 0 now) in each day's `extra`; the dashboard's card list still has `today` (always false: no card sits in a plan deck).
- The review pick (`planner/decide/reviews.py`) is only reported now: the decks it dealt into are retired. Its `by_deck` still counts the
  low-level design reviews that `taken` leaves out, as the report line always did.
- `planner/model/decks.py` keeps `RETIRED` and `DAILY` and `collection.SYSTEM_DESIGN_DECKS` / `DUE_DECKS` keep naming them: a card an earlier run
  lent them is still read as its own deck's card and sent home, and the Anki searches stay the ones the recording holds.
- `presets.owned_decks` (`exclusive_presets`: the owned decks deal no new cards, restored by `caps` afterwards) is not on design.md's list and
  has no retired deck in it; it looks like it served only the plan deck. Left; for Chi to decide.

Bugs found (not fixed unless said):

- `daily_extra.prepare` excluded the day's LeetCode picks from the review count, `backlog` therefore could differ by those cards. With the picks retired
  the replay shows the same 266 waiting, so no effect today.
- `by_deck` counted LLD reviews that `taken` dropped (kept, see above). `work_new` in the report only existed when the plan deck did.
- The review pick took the work deck's budget through a module global (`REVIEWS.setdefault` inside `work_root`); it is now `reviews.budgets(cfg)`.
- `quick_plan.settings()` read the config file again inside the run; `decide` now takes it from the config it was given (same values: the sprint
  only changes `daily_new`).
- Needs a change in `trellis/` (not mine): none new. Still open from T2: `trellis/exam_points.py` has its own `KP` path.

## Notes from T4

`scripts/quick_deck.py` (1,216 lines) and `quick_plan.py` (242) are now command lines (64 and 53 lines) over:

- `planner/quick/`: `rules` (the reading budget and `check`, cut into one small function per format), `cards` (writers' rows, verdicts,
  the self-graded rewrites, `all_cards`), `gate` (gate, show), `fields` (card to note fields, the 原卡 and 图谱 blocks), `templates` (the
  note types, assembled from `templates/`), `push`, `tap`, `preview`, `report`.
- `planner/quick/templates/`: `quick.css`, per format `<format>.front.html|js` and `.back.html|js`, and `shared/` (the script parts every
  tapped format uses). A line that starts with `//` is a comment; lines are stripped and joined, so Anki gets the same bytes.
  `tests/planner/test_quick_templates.py` holds a hash of each assembled front and back (three variants: with and without the Note
  fields, and with auto flip off). The hashes were taken from the old Python strings: the files reproduce them exactly.
- `planner/inputs/quick.py` (points, the cards in Anki with their answers, the saved plan), `planner/decide/quick.py` (pure: `decide`,
  `target_day`, `prerequisites`), `planner/apply/quick.py` (the waiting deck, `deal`, `park`, the writes, `plan`, `for_the_day`),
  `planner/report/quick.py` (`line`, `show`). `due_count` is asked only when the day is not decided yet, as before.
- `scripts/test_cards.py` is gone: the page pieces (`SOURCE_CSS`, `GRAPH_CSS`, `graph_block`, `source_block`, `some`, `length_tell`) are
  `planner/model/backs.py`, `source_notes` is `planner/inputs/sources.py`; `daily_quiz`, `card_tests`, `recog_bank` import from there.
  `first_answers` had no caller and went. `match_note_fields` moved from `anki_refresh.py` to `planner/inputs/note_fields.py` (planner may
  not import a script).
- `quick` may import `apply` (test_architecture): `push` parks the fresh cards through `apply.quick`.

Removed: `select` (and `plain`, `day_name`, `CHUNK`, which only it used), `quick_plan.deepen`, and a second `order` branch of `sides()` that
could never run. Checked against the old code on all 3,151 cards of the repository plus 30 random mutations each: `check` gives the same
answer (97,681 cases), `fields` the same fields.

Kept as it was (noticed, not changed): the plan writes `prereq.json` (a file in the repository) even on a dry run, when a model is at hand.

## Notes from T4b

`daily_quiz.py`, `card_tests.py`, `recog_bank.py`, `recog_review.py` and `company_deck.py` are command lines now (each under 70 lines).

- `planner/questions/`: `bank` (the one table of sets, `authored`, the question's note fields: `choices` is the one shuffle-and-letters code that
  three importers had), `lint`, `models` (the Recog note types), `importing` (a file of recognition questions; questions written from source
  cards), `backs` (the 图谱 and 原卡 blocks; writing them again), `chunks` (todo files, review, merge, the stage of each chunk, `import-ready`),
  `learning` (the learning cards of the algorithm deck), `settle` (settle, score), `framework` (what `recog_bank.py` did). `card_tests` no longer fills
  `daily_quiz.SETS` at import: `SETS` is a table of three `QuestionSet`s, the AI set's groups are read when asked for (`source_groups`).
- The retired quiz: `settle` and `score` keep only the recognition branch; the entry point still answers "give --set, one of ['recog']" as before.
- `planner/questions` cannot import `scripts/lc_tree.py`, so it takes an `AlgorithmTree` (core problems, each list's leaves with their learning
  card's id): `lc_tree.for_questions()` builds it. `lc_tree` is the one script a script of this family imports.
- `planner/apply/sprint_decks.py`: the sprint deck is an argument (`pick(cfg, name)`), no `SELECTED`. The ledger: the two files stay
  (`homes.json` for the daily decks, `company_homes.json` for the sprint decks); the write is one function, `decks.write_ledger(path, ledger)`.
  The preset is `presets.clone_and_assign` (it now names the deck it copies from and asks for it only when the preset is not known yet, so the
  same questions are asked as before). A sprint deck whose preset could not be cloned now stops with an error instead of saving `null`.
- Sweep: `lc_data.problem_numbers`, `card_preview.py`, `lcp_merge_read.py`, `svg_unfence.py` deleted (nothing named them). Own loops over
  `cardsInfo`/`notesInfo` became `trellis.anki.cards_info`/`notes_info` (batch of 500; the replay keeps those per id) and the `id::` tag scans became
  `trellis.traces.card_id_from_tags`, in 14 scripts; `planner.inputs.files.read_jsonl` is the one reader of JSON lines (the planner's history, the
  test decks' records, five scripts). `reposition_new.py` and `rename_decks.py` untouched (run with Anki's own library).
- `research/companies/millennium/deck/build_plan.py` imported `daily_quiz.tree_cards`, `jsonl`, `lc_number`: now from `planner`.

Kept as it was (noticed, not changed): `scripts/plan_evidence.py` reads its JSON lines with a `try` per line (skips a broken one), so it
keeps its own loop. `trellis/snapshot.py` has a comment that names `scripts/card_tests.py SETS` (in `trellis/`, not mine).
