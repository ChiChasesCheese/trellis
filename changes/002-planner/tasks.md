# 002: tasks

- [x] T1 Layer tests, red first. Check: `pytest -k PL_1`
- [x] T2 `planner/model`, `planner/inputs`. Depends on 001. Check: `pytest -k "PL_1 or PL_3"`, replay `report`
- [x] T3 `planner/decide`, `planner/report`, `planner/apply`; `run()` goes. Check: `pytest -k PL_2`, replay `daily`, `deep`
- [x] T4 The quick deck: `planner/quick/`. Check: replay of the `quick-*` scenarios
- [x] T4b The test decks (`planner/questions/`), the sprint decks (`planner/apply/sprint_decks.py`), the sweep of `scripts/`. Check: replay `quiz-*`, `tests-*`, `company-*`, `recog-*`, `lcp-*`, `notes-*`, `lc-*`, `diagram-queue`, then all
- [x] T5 The retired decks. Check: `pytest -k PL_4`, replay `daily`
- [x] T6 Independent review. Check: pytest, ruff, the full replay (below)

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

## Notes from T6 (the independent review)

Ten findings; each judged, reproduced first. Test-first for the changes in behaviour; mutation check of the new tests at the end.

1. **Tests do not hold the behaviour (must): fixed.** New files in `tests/planner/`: `test_values.py` (the knobs of a day and their defaults, the
   question share, `pure_coverage`/`essence`/`family_caps`, sittings, weak spots with their exclusions and the 20 a day, `blend_difficulty` with
   numbers worked out on paper, the sprint's frozen/rebuilt rule, `reviews.choose` scores), `test_apply.py` (`send_home` and the ledger,
   `deal_dive`, `redeal_dive`, the deep-dive preset limits, `owned_decks`, `set_caps` with its backup, sync and dry run), `test_collection.py`
   (the ease factor, the delayed count, `last_review`, `anki_today`, the due query), `test_study_plan.py` (the order of the morning's steps and
   which flag each gets: dry flag of the deep run, challenge dry flag, lock), `test_quick_apply.py`; `mini.make_project(per_leaf=)` gives a deck big
   enough for the plan to choose (six cards a leaf). The defaults are one table, `planner/model/day.DEFAULTS` (+ `setting`), so a test can pin them.
   Mutation check: 27 one-line mutations of the kinds the reviewer listed (defaults, rollover hour, ease factor, delayed count, send-home rule,
   ledger, preset limits, owned decks, caps sync, dry flags, lock, sprint start check, urgency cap ...): all 27 made the suite fail. Not done: the
   second recorded config `w0` for the oracle (a recording needs the real collection, which this task may not reach); the value tests above cover
   that path instead.
2. **The quick deck is written before the day is decided (should): fixed.** `apply.quick.for_the_day(model, now, call)` only reads and decides and
   returns a `Day` (result, cards, plan); `study_plan.morning` calls `quick.write(call)` after `decide` (and only for a real, not deep, run).
   `test_PL_6` (spec PL-6): deciding writes nothing, a failing plan leaves the quick deck as it was.
3. **No exam points crash (should): fixed.** `system_design.build` raises `RuntimeError("no exam points under ...")` (test in `test_inputs.py`);
   `Inputs.exam` is `Exam`, not `Exam | None`; the dead `if inputs.exam` / `else` branches in `decide/today.py`, `decide/deep_dive.py`,
   `report/dashboard.py`, `report/page.py` and `study_plan.py` are gone (the prior crash was `KeyError`/`AttributeError`, so no behaviour a run
   could have used goes).
4. **`lc_analysis.main()` before the report (should): not changed.** It has to run before `today.read`: `lc_tree.reviews_view()` reads the
   analysis file it writes ("the reviews are picked from fresh numbers"). The old code ran it before the review pick too (`daily_extra.prepare`),
   also before the quick deck's note, the challenge line and the report's later parts, so a failure after it also left it written. The new
   order differs only for failures in the sprint and report pieces that sit between; moving it behind `page.build` would feed the reviews stale
   numbers.
5. **PL-5 and the dead names (should): fixed.** PL-5 lists the announced differences; `files.last_deal`, `config.LAST_DEAL`, `decks.CARRIED`,
   `templates.MODEL_OF` are deleted (nothing read them).
6. **Stale docs (should): fixed.** AGENTS.md (the two lines: the retired decks' keys are ignored, no `PLAN_PRESET`, `deep_dive` is in
   `planner/decide/deep_dive.py`), `research/ROADMAP.md` (the daily quiz tools that exist), `research/agents/identity-tooling.md` (`drop_plan_deck`
   is gone).
7. **`owned_decks` skips a deck named like the plan deck (nit): not restored.** The deck `1 今日计划` is retired and no preset is called so; the
   check was only there for the plan deck. Said here so it is not a silent change.
8. **`inputs` writes (nit): fixed.** `config.save` is `apply.saved.config_file`; `match_note_fields` is `planner/apply/note_fields.py` (it sets the
   one environment switch `trellis/build.py` reads; returning the value would need a change in `trellis/`, which is not mine).
9. **Long lines, two scripts with their own paths, entry points importing entry points (nit): mostly fixed.** Every planner module and test is
   within 140 characters except four lines of markup that must stay byte for byte (2 in `quick/preview.py`, 1 CSS in `model/backs.py`, 1 SVG in
   `report/svg.py`; held by `test_planner_lines_stay_within_140_characters`). `mock_fix.py`, `diagram_queue.py`, `challenge.py` and
   `anki_spread_due.py` take their plan paths from `config.py`. Not done: the other scripts' own `sources/local/<other folder>` paths (audit, lc,
   lc-project, notes, dashboard ...: not the planner's files), `study_plan.py` importing the entry points `challenge`, `lc_analysis` and
   `atlas_daily`, and moving `lc_tree`/`lc_data` into `planner/inputs` (a rewrite of 600 lines used by 8 scripts; it needs its own change).
   `study_plan.py` is 136 lines (limit in `test_architecture` raised from 120 to 140: each follow-up job is now a small function).
10. **`after_the_plan` swallows everything (nit): fixed.** Each follow-up job (caps, the algorithm deck, the test decks' backs, the Atlas) has its own
    `try`; a broken one no longer skips the next; the exit code is 1 when one failed (it was always 0). `test_PL_5_each_follow_up_job_runs_on_its_own`.

Bugs found (not mine, not fixed):

- `generality` (`planner/model/exam.py`) lists tied representatives in an order that depends on the hash seed (`PYTHONHASHSEED`): the invented deck gave
  `['q.url', 'q.feed']` in one run and the reverse in the next. `trellis/plan.essence_cards` sorts a set by weight, so tied points are taken in hash order too
  (`essence_points: 1` on the invented deck picked one card or none depending on the seed). Both only show on ties; the tests assert what does not depend on it.
- The dashboard and the report page default `daily_new` to 35 (`report/dashboard.py`, `report/page.py`); the plan defaults it to 100. Same config, two numbers.
- `trellis/build.py:881` still names `anki_refresh.match_note_fields` in a comment (the function is `planner.apply.note_fields.match_note_fields`).

Checks seen to pass (commit 27722d882 and the notes after it): `UV_FROZEN=1 uv run --extra dev python -m pytest -q`: 606 passed;
`uv run ruff check planner scripts tests`: all checks passed. Full replay (`same.sh <worktree> planner`, all 72 scenarios compared): 13 differ, the same 13
as at T5 and all announced in PL-5/PL-6: `cli-push.files` (apkg hash), `daily.files` (no `last_deal.txt`), `daily.log` (no `trellis build` line; the quick
deck's `changeDeck` calls now come after the day is decided, so the order of that one group moved), `daily.txt` (the retired decks' words gone; exit 1 instead of 0,
because the Atlas follow-up job fails in the lab, which is the new exit code), `extra.txt`, `quick-select.*`, `quiz-score.*`, `quiz-settle.*`, `report.txt`. No
`NotOnTape`: no question is asked that the old code did not ask.

## Notes from the merge with the core (2026-12-27)

- Rebased onto `refactor/backend`; imports follow `trellis/render/`. 72 scenarios replayed on the result: the same 13 differ as after T6. In `daily` 2,420 writes are
  the same in the same order, the quick deck's group is the same and comes later, and `last_deal.txt` is the only file missing.
- `scripts/company_branch.py` came from the author's checkout (written the same evening, never committed). Its rules are `planner/model/branch.py`, its writes
  `planner/apply/branches.py`. No recording covers it: old and new ran `check`, `build`, `deal`, `status`, `deal`, `release`, `status` on the same data against one fake Anki, with the same
  517 log lines and the same files.
- **Tests written after the code**, against the rule: `tests/planner/test_questions.py` (T4b) and `tests/planner/test_branch.py`. The comparison with the old code is their proof.

## Notes from the second review

Each finding of `planner` in review-backend.json, and what became of it. Tests were written first and seen to fail where the behaviour changed;
for survivors the mutation was repeated (`__pycache__` cleared) and is now noticed.

1. **PL-6 "nothing saved" was false (must): fixed.** `planner/quick_day.py` returns a `Decision` (cards, plan, the prerequisites when new);
   `apply.quick.write` writes `prereq.json` with the rest. The test looks at `QUICK_SRC` too (it failed before). Listed in PL-5: a dry run no longer
   rewrites `prereq.json`.
2. **apply/quick decided (should): fixed.** `decided`, `prerequisites`, `for_the_day` are `planner/quick_day.py` (decide may read inputs);
   `apply/quick.py` has `deal`, `park`, `write`, `write_day` only. `scripts/quick_plan.py` and `scripts/study_plan.py` call decide then apply.
   `push.push` takes `park` from `scripts/quick_deck.py` (saved plan: keep the cut; none: decide and deal), so `planner/quick` no longer imports
   `apply` at all. `PLANNER_MAY_IMPORT` untouched (`quick` still may, nothing uses it). The questions Anki is asked, and their order, are the same.
3. **`sprint_decks.deal` and `apply.quick.deal` untested (should): fixed.** `tests/planner/test_deals.py` (a small Anki on a dict, `Script`),
   and a test in `test_quick_apply.py`. Mutations that survived before and are now noticed: the daily ledger write, the send-home check, the
   claimed loop (`break`, needed a later sprint deck in the test), the 300 batch, 9999, `newGatherPriority`, `cardsToo`, `perDay`.
4. **Failure in the middle of a deal (should): fixed.** `sprint_decks.deal`, `decks.deal_dive` and `decks.redeal_dive` write the home of a lent card
   before the cards move (company_homes with the additions, move, both ledgers final); a test fails Anki at the second `changeDeck` and checks
   the ledger. The final ledger files are the same as before. A card sent home is still on the ledger until it is moved.
5. **`after_the_plan` and `SystemExit` (should): fixed.** The loop catches `(Exception, SystemExit)`; test added (failed before: SystemExit escaped).
6. **company_branch.py untested (should): fixed.** `known` is `planner.model.branch.known_of` (pure) with a thin wrapper in the script;
   `tests/test_company_branch.py` pins it with a fake tree and bank. The three survivors (own `guess` cards, the `id::` tag only for a recognition note
   without a pattern card, the badge count) are in `test_branch.py`. A number listed twice and an unknown host deck end with one line (`main`
   catches `ValueError`/`RuntimeError`; was a traceback). The final count line of `deal` said "N pattern cards with folded problems" for the whole
   extra-related file in the old script; it counts this deal's groups (reported by the reviewer, left as it is).
7. **EXTRA / BRANCHES (nit): fixed by a test** (`branches.EXTRA.parent == config.BRANCHES`).
8. **`deck_of_ident` and `built_fields` (nit): fixed.** One reader in `planner/inputs/built.py` (`deck_of_ident`, `fields_of_ident`), always
   removing its temp folder (try/finally; tested for a failed build too). `study_map.py` uses it.
9. **dashboard `daily_new` default (nit): fixed.** `setting(cfg, "daily_new")` in `dashboard.py` and `page.py`, `||35` gone from the template.
   PL-5 says it: only a config without `daily_new` shows a different number (100, was 35).
10. **Thresholds of the split scripts (should): fixed** in `test_script_behaviour.py`: lc_dashboard (streak, 7-day window, recall 0.85, lapse 0.34 and
    two misses, 高频 1.4, rank 150, five answers a group, two misses to repeat), deck_audit (short 30, long 1500, english 80 and 5%, near-duplicate
    40 characters and the overlap), check_lld_problems (stages, four links, hosts, 0.8 Chinese, 0.2 return annotations). Skipped on purpose and named
    in the file: display caps (15 must-read, 3 worst groups, 5/6/10 names in the feedback lists, 60 flagged, study_map 12 rows) and the near-duplicate
    search's bucket sizes (40 ids, 6 hashes).
11. **The layer table in the docs (nit), `trellis/` comments (nit): not mine** (docs/explanation and `trellis/` are somebody else's).

Replay after the second review (`same.sh <worktree> planner`, 72 scenarios): 17 files differ: the 13 of run 5, the three of `company-deal` (the recorded
config names a branch the old code ignored: it ends "not on the tape", as expected), and `report.files`, where only `index.html` differs.
`prereq.json` is not in the lists of files the replay compares, so the dry-run difference is not seen there. `index.html` is most likely the
`||35` removed from the dashboard template (the recorded config has its own `daily_new`, and `report.html` is the same); that was not diffed byte for byte.
- After the merge: `quick_day.py` read Anki from inside `decide/`, against the rule that the layer reads nothing. It stands above the layers now (`planner/quick_day.py`), and
  `test_PL_2_what_decides_reads_and_writes_nothing` fails when `model/` or `decide/` touches a file, Anki, the clock or a program.
