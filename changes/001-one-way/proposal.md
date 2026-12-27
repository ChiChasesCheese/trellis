# 001 Dependencies point one way: proposal

## Now (main at 1c88945e, measured 2026-12-27, [run 1](../../docs/runs/README.md))

- 145 Python modules in `trellis/` and `scripts/`, 283 imports between them. Two import cycles: `trellis.atlas / export / snapshot`
  and `scripts.plan_evidence / quick_deck / quick_plan / study_plan`.
- The library imports its own callers: `trellis/kp_footer.py` loads `scripts/plan_kp.py` and `trellis/export.py` loads
  `scripts/private_guard.py`, both by editing `sys.path` at run time.
- Twelve scripts carry a private copy of the AnkiConnect client. They differ in timeout, retries and error text; two do not wait
  while Anki is syncing, one hides the real error.

## After

`scripts/` (commands) → `planner/` (the author's daily planner, change 002) → `trellis/` (the library). Never the other way, no
cycles, and one client. A test holds each rule, so the next agent cannot quietly undo it.

## Decisions

- **The test reads the import graph with `ast`**, lazy imports included. A cycle hidden inside a function is still a cycle.
- **The client gains what the copies had**: a longer timeout, the action's name in the error, batched `cards_info` /
  `notes_info`. It loses nothing.
- **Behaviour is proved by replay**, not by reading: [`scripts/replay.py`](../../scripts/replay.py) answers Anki from a tape, records every
  write without doing it, and the logs before and after are compared.

## Not in this change

Splitting the big files (002, 003). `scripts/reposition_new.py` and `rename_decks.py` run outside the project on Anki's own
library and stay as they are.
