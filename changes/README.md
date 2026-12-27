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
| [001](001-one-way/proposal.md) | Dependencies point one way; one Anki client | in progress |
| [002](002-planner/proposal.md) | The daily planner becomes a package; retired decks go | in progress |
| [003](003-core/proposal.md) | The command line and the card renderer, one job per module | in progress |
| [004](004-atlas-app/proposal.md) | The Atlas app by feature; the contract is checked against its schema | waits for Chi |
| [005](005-portfolio/proposal.md) | A stranger can see what this is, run it and check the claims | planned |

## Resuming

Start: `origin/atlas-lab` at 7923d4ba (it holds all of `main`). **`atlas/app` is read-only until Chi says otherwise**: change 004 waits, and its
design has to be read again against [ADR 0019](../docs/adr/0019-the-page-is-assembled-from-parts-that-only-know-a-contract.md), which came with that branch. Nothing is pushed to
`atlas-lab` or `main`; the result is a draft pull request, merged only when Chi says so.

| Branch | Worktree | What | State |
|---|---|---|---|
| `refactor/backend` | `~/Code/trellis-refactor-core` | the branch everything comes together on; change 003 is worked on here | 003 written, reviewed and fixed (da2832914); see "Next" |
| `refactor/deep-modules` | `~/Code/trellis-refactor` | change 002 (`planner/`, `scripts/`), started from `main`; to be rebased onto `refactor/backend` when done | T1, T2 and the quick deck committed (470176e80); test decks, review and fixes open |
| `refactor/portfolio` | `~/Code/trellis-refactor-portfolio` | change 005, based on `refactor/backend` | on this base; T1, T2, README, architecture page and runs 3–4 done; the "after" numbers and T4 when 002 is in |
| `refactor/app` | `~/Code/trellis-refactor-app` | change 004, three commits of moves on the old `main` | stopped 2026-12-27 04:03 |

Behaviour is checked against a recording in a private lab folder on Chi's machine (`~/.local/state/trellis-refactor-lab`, tools in it under `tools/`):
`tools/same.sh <worktree> <copy name> [scenario …]` and `tools/decks.py`. Read this page, then the first `tasks.md` with an open box, then `git log` of each branch.

**Next** (written 2026-12-27 05:00 PT):

1. Planner (running again since 06:05): resume workflow run `wf_fd3d1065-1ef` with the script `tools/wf_planner.js` in the lab folder, or go on by hand from the first open box in 002.
2. Rebase `refactor/deep-modules` onto `refactor/backend`, then change the scripts' imports from `trellis.build` to `trellis.render`: the list is
   `fix.imports_to_change` in `core-report.json` in the lab folder. Three tests are red on `refactor/backend` only because of that
   (`test_DP_2_no_cycles`, `test_every_name_taken_from_another_module_exists`, `test_a_day_is_interleaved_and_a_family_is_capped`), and `test_quick_plan.py` cannot be loaded.
3. Run all 69 scenarios and `tools/decks.py` on the result; so far 003 was compared on 15 scenarios and all 31,886 note fingerprints.
4. Then change 005: numbers, architecture page, a run from a fresh clone, a draft pull request.

**To port before a merge:** scripts written in the main checkout on the evening of 2026-12-27 and never committed there:
`scripts/company_branch.py` with its test, and `load_plan` in `company_deck.py`. They wait for the planner, which is moving `company_deck.py`.
Done: the second local file in `load_extra_related` (now `trellis/render/examples.py`).
