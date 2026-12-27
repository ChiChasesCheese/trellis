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

### PL-5 The same day as before
- **WHEN** `study_plan.py daily` is replayed on the recorded collection with the old and the new code
- **THEN** the writes to Anki are the same, in the same order, and so are the files
