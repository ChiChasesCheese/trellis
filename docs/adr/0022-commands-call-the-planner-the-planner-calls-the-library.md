# Commands call the planner, the planner calls the library

Three layers, one direction: `scripts/` (commands, a few lines each) → `planner/` (the author's own study planner: these decks, this budget,
this config) → `trellis/` (the library anybody could use). A module may import what is to its right, never what is to its left, and
there are no cycles, not even hidden in a function. `tests/test_architecture.py` parses the imports and fails otherwise.

It grew the other way round. The library reached into `scripts/` for two helpers by editing `sys.path`, four planner scripts
imported each other in a circle, and twelve scripts each had their own copy of the AnkiConnect client. Each step was
reasonable; together they meant that no part could be read, tested or changed alone, and a fix to the client reached one copy in
thirteen.

## Consequences

- What the library needs lives in the library. `scripts/private_guard.py` (a git hook that must run on a bare Python) keeps its
  command and imports the term list from `trellis/private_terms.py`, which uses the standard library only.
- `trellis/anki.py` is the only file that talks to Anki. A new behaviour of AnkiConnect is handled once.
- `planner/` is not part of the installed package: it is one person's configuration of the system, in the same repository because
  it shares its tests and its history.

## Considered options

- **Leave the planner in `scripts/` and only cut the cycles.** Cheaper, but a folder of 80 files with no inside and outside is how the
  cycles came about.
- **Put the planner inside `trellis/`.** Then the library would carry deck names and weights that mean nothing to anybody else.
- **An import linter as a dependency.** Forty lines of `ast` do it, say why in their message, and see the lazy imports.
