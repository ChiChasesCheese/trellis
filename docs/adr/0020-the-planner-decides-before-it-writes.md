# The planner decides before it writes

The morning run reads the vault and Anki, decides the day, then writes: cards to decks, options to presets, a report to disk. These were
interleaved in one 210-line function that also handed results on through module variables. A mistake in the middle left half a
day dealt, and nothing could be tested without a live collection.

Now `planner/decide` takes everything it needs as arguments and returns the plan as a value. Only `planner/apply` writes to Anki, only
`planner/report` writes pages, and both take the finished plan.

**Retired decks are deleted from the code.** Three daily decks and the daily quiz were switched off in November by config flags
that nobody will turn on again, while the code behind them still ran each morning. A flag for something that is over is a second
program to maintain. Their cards and reviews are untouched (ADR 0016), and git has the code.

## Consequences

- A day can be planned in a test, twice, with different configs, and compared.
- Refactoring is proved by replay: the same recorded collection, the old code and the new, and the list of writes compared line by line.
- The old config keys are ignored, not an error: the config file is local and older than this decision.

## Considered options

- **A transaction around the writes.** AnkiConnect has none.
- **Keep the flags.** Costs about 390 lines and a second path through every step.
