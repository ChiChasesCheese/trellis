# planner

### PL-1 Layers
- **WHEN** the imports inside `planner/` are drawn
- **THEN** `model` imports nothing of `planner`; `inputs` only `model`; `decide` only `model` and `inputs`; `apply` and `report` not each other

### PL-2 Deciding touches nothing
- **WHEN** today's plan is decided with an Anki client that fails on every call
- **THEN** the plan comes out, and no file has changed

### PL-3 Nothing is remembered between calls
- **WHEN** two different configs are planned one after the other in one process
- **THEN** the second plan is the one it would have been alone

### PL-4 Retired decks cannot come back by accident
- **WHEN** the config still carries `plan_deck`, `lc_deck` or `lld_deck`, whatever the value
- **THEN** no card is dealt to 今日计划, 今日算法, 今日低层设计 or 每日测验

### PL-5 The same day as before, except what is listed
- **WHEN** `study_plan.py daily` is replayed on the recorded collection with the old and the new code
- **THEN** the writes to Anki and the files are the same, with these announced differences:
  - `last_deal.txt` is no longer written, and the `trellis build` line is gone from the daily log (both belonged to the plan deck);
  - the quick deck's writes (deal, `perDay`, `plan_state.json`, `deepen.json`, `plan_log.jsonl`) come after the day is decided, not before (PL-6);
  - the report, `daily` and `extra` lose the lines of the retired decks; `quick_deck.py select` is gone, and the daily quiz's `settle`, `score`, `import`, `lint` need `--set`;
  - a follow-up job that fails (caps, the algorithm deck, the test decks' backs, the Atlas), also with `SystemExit`, no longer stops the ones
    behind it, and the exit code is 1 when one failed;
  - a dry run (`report`, `quick_plan.py` without `--apply`) no longer rewrites `research/decks/quick/prereq.json`; it is written with the day;
  - the dashboard and the report page show `daily_new` from the one table of defaults (100) when the config has none; they showed 35 then.
    Only a config without `daily_new` changes what is shown;
  - a card lent to a sprint deck or to the deep dive has its home on disk before it moves (the ledgers were written after the moves);
  - a mistake in a company's file (a number listed twice, an unknown host deck) ends with one line, not a traceback.
- **CHECKED BY** a run on the recording: it holds real cards, so it cannot be a test in the repository. The run is logged in docs/runs.

### PL-6 The quick deck is written after the day is decided
- **WHEN** the plan stops with an error after the quick deck was decided
- **THEN** nothing of the quick deck has been dealt or saved: the decision (`planner/quick_day.py`) writes no file, and the prerequisites it
  computed travel in its value and are written with the rest of the day (`prereq.json` too)
