# 002: tasks

- [x] T1 Layer tests, red first. Check: `pytest -k PL_1`
- [x] T2 `planner/model`, `planner/inputs`. Depends on 001. Check: `pytest -k "PL_1 or PL_3"`, replay `report`
- [ ] T3 `planner/decide`, `planner/report`, `planner/apply`; `run()` goes. Check: `pytest -k PL_2`, replay `daily`, `deep`
- [ ] T4 The quick deck: `planner/quick/`. Check: replay of the `quick-*` scenarios
- [ ] T5 The retired decks. Check: `pytest -k PL_4`, replay `daily`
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
