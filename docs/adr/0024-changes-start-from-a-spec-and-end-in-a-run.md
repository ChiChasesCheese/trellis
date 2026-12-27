# Changes start from a spec and end in a run

Most code here is written by coding agents. An agent is quick and confident, also when it is wrong, and the next one starts without
its memory. So a change to the code now leaves four things in the repository: a spec with numbered requirements, tasks with
the command that proves each, tests named after the requirements, and an entry in `docs/runs/` for what was measured, also when it failed.
Somebody who did not write the code reviews it. The steps are in [`changes/README.md`](../../changes/README.md).

Taken over from [backread](https://github.com/ChiChasesCheese/backread), where it was tried over twenty changes.

## Consequences

- A new session resumes from the first open box, not from a chat.
- "It works" always has a command behind it. What was not run is said as plainly as what was.
- Study content keeps its own rules (briefs in `research/agents/`, gates in `docs/reference/checks.md`); this is for code.

## Considered options

- **Issues and a project board.** Not reviewed together with the code, and not there offline.
- **A task database** (beads). Tried in backread against conditions written down before; a plain clone cannot see the tasks.
