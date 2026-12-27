# Changes

How code changes are made here since 2026-12-27. The method comes from [backread](https://github.com/ChiChasesCheese/backread);
why it was taken over is in [ADR 0024](../docs/adr/0024-changes-start-from-a-spec-and-end-in-a-run.md).

1. **Spec first.** `changes/<nnn>-<name>/proposal.md` says what is wrong now, with numbers, and what will be true after.
   `specs/<area>/spec.md` lists requirements with ids (`### DP-1`), each with WHEN and THEN. A larger change has a `design.md`.
2. **Then tasks.** `tasks.md`: each task says what it depends on and the command that proves it. An agent saying "done" does
   not tick a box; the command does.
3. **A failing test, then code.** Every id has a test named after it (`test_DP_1_…`); `scripts/check_spec_ids.py` fails when
   one is missing. The app's tests carry the id in their title (`AT-1 …`).
4. **Review by a session that did not write the code.** Its findings and what became of them go into `tasks.md`.
5. **Docs in the same change.** A decision that would surprise a later reader gets an ADR.
6. **Every measured run is logged** in [docs/runs](../docs/runs/README.md), the failed ones too.

| Change | What | State |
|---|---|---|
| [001](001-one-way/proposal.md) | Dependencies point one way; one Anki client | done |
| [002](002-planner/proposal.md) | The daily planner becomes a package; retired decks go | done |
| [003](003-core/proposal.md) | The command line and the card renderer, one job per module | in progress |
| [004](004-atlas-app/proposal.md) | The Atlas app by feature; the contract is checked against its schema | waits |
| [005](005-portfolio/proposal.md) | A stranger can see what this is, run it and check the claims | in progress |

Open work is in the `tasks.md` with an unticked box. Change 004 waits: the app is being rebuilt on another branch, and its design has to be read again against
[ADR 0019](../docs/adr/0019-the-page-is-assembled-from-parts-that-only-know-a-contract.md).
