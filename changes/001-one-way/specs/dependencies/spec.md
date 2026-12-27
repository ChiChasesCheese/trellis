# dependencies

### DP-1 The library knows nothing of its callers
- **WHEN** any module of `trellis/` is parsed
- **THEN** it imports nothing from `scripts/` or `planner/`, at the top or inside a function, and never edits `sys.path`

### DP-2 No cycles
- **WHEN** the imports of `trellis/`, `planner/` and `scripts/` are drawn as a graph, lazy ones included
- **THEN** it has no cycle

### DP-3 One AnkiConnect client
- **WHEN** the tracked Python files are searched for the AnkiConnect port
- **THEN** only `trellis/anki.py` has it, apart from help texts
- **WHEN** Anki answers that a sync is still running
- **THEN** the client waits and asks again, whichever command called it
- **WHEN** Anki refuses an action
- **THEN** the error names the action

### DP-4 Many cards, one question
- **WHEN** a caller asks for more cards or notes than one batch holds
- **THEN** it gets them all, in the order asked, and writes no loop of its own

### DP-5 A replay writes nothing
- **WHEN** a script runs under `scripts/replay.py` and asks Anki to change something, starts another program or opens a web page
- **THEN** that is written to the log and not done
- **WHEN** it asks something that is not on the tape
- **THEN** the run stops and says what was missing
