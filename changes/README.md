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
| [004](004-atlas-app/proposal.md) | The Atlas app by feature; the contract is checked against its schema | waits for Chi |
| [005](005-portfolio/proposal.md) | A stranger can see what this is, run it and check the claims | in progress |

## Resuming

Start: `origin/atlas-lab` at 7923d4ba (it holds all of `main`). **`atlas/app` is read-only until Chi says otherwise**: change 004 waits, and its
design has to be read again against [ADR 0019](../docs/adr/0019-the-page-is-assembled-from-parts-that-only-know-a-contract.md), which came with that branch. Nothing is pushed to
`atlas-lab` or `main`; the result is a draft pull request, merged only when Chi says so.

Everything finished is on **`refactor/portfolio`**, and `refactor/backend` and `refactor/deep-modules` start from the same commit (8d90cfe7).

| Branch | Worktree | What | State |
|---|---|---|---|
| `refactor/portfolio` | `~/Code/trellis-refactor-portfolio` | the branch the pull request is made from; change 005 is worked on here | 001, 002, 003 T1 to T5, company branch, README, architecture, runs 1 to 5 |
| `refactor/backend` | `~/Code/trellis-refactor-core` | 003 T6, the long functions of `trellis/` | running |
| `refactor/deep-modules` | `~/Code/trellis-refactor` | 003 T6, the long functions of `scripts/` | running |
| `refactor/app` | `~/Code/trellis-refactor-app` | change 004, three commits of moves on the old `main` | stopped 2026-12-27 04:03 |

`backup/deep-modules-before-rebase` and `backup/portfolio-before-rebase` hold the branches as they were before they were put together.

Behaviour is checked against a recording in a private lab folder on Chi's machine (`~/.local/state/trellis-refactor-lab`, tools in it under `tools/`):
`tools/same.sh <worktree> <copy name> [scenario …]` and `tools/decks.py`. Read this page, then the first `tasks.md` with an open box, then `git log` of each branch.

**Next** (written 2026-12-27):

1. 003 T6: merge the two branches here (the only shared file should be the list `OVER_LONGEST` in `tests/test_architecture.py`), replay all 72 scenarios, compare all decks.
2. 003 T7: an independent review of the whole back end; fix what it finds.
3. 005 T3: a run with the numbers after, `CHANGELOG.md`, a quickstart by hand on a fresh clone. 005 T4: a session that has never seen the repository follows the README.
4. A draft pull request against `atlas-lab`'s starting point or `main`, as Chi decides. Nothing is merged without Chi's word.

Nothing is left to port from the main checkout: `company_branch.py`, `load_plan` and the second file of `load_extra_related` are in.
