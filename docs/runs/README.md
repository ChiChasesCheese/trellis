# Runs

Every measurement made for a change, oldest first, the failed ones too. Times are Pacific. The machine is an Apple Silicon Mac mini
(macOS 27, Python 3.14, Node 26) that also does other work, so seconds are rough and counts are exact.

| # | Date | Commit | What | Result |
|---|---|---|---|---|
| [1](#1-before) | 2026-12-27 | 1c88945e | everything, before the refactor | all tests pass; one command found broken |
| [2](#2-one-client-same-behaviour) | 2026-12-27 | change 001 | 69 commands replayed, every deck built, old code against new | the same, after two mistakes in the comparison itself |
| [3](#3-the-new-starting-point) | 2026-12-27 | 7923d4ba | everything but the browser tests, on the new starting point | all tests pass |
| [4](#4-the-core-split) | 2026-12-27 | da283291 | tests, 15 commands replayed, every deck built | decks the same; 3 tests fail, all waiting for the planner |
| [5](#5-the-planner-and-the-core-together) | 2026-12-27 | 67d774dd | tests, 72 commands replayed | tests pass; 13 output files differ, each one announced in the spec |
| [6](#6-after) | 2026-12-27 | c3a20691 | everything, after the review | all tests pass on three Pythons; decks the same; code not shorter |

## 1 Before

| What | Command | Result |
|---|---|---|
| Python tests | `uv run --with pytest python -m pytest -q` | 516 passed, 3 skipped, 26.7 s |
| App unit tests | `pnpm test` | 267 passed in 19 files, 2.0 s |
| App end to end, first try | `pnpm e2e` | 88 of 205 passed. The 116 WebKit and iPhone tests could not start, because that browser was not installed; one Chromium test failed too, and which one was not kept |
| App end to end, with WebKit installed | `pnpm e2e` | 205 passed (Chromium 89, WebKit 89, iPhone 27), 1 min 54 s |
| Types, build, size | `pnpm typecheck`, `build`, `size` | clean; first page 61.8 kB of JavaScript, gzip |
| Lines run by the Python tests | the same with `--cov=trellis --cov=scripts` | 42% of 18,962 statements; `study_plan.py` 15%, `quick_deck.py` 13%, `cli.py` 69%, `build.py` 92% |
| Python size | `wc -l` | `trellis/` 14,165 lines, `scripts/` 15,105 |
| Largest Python files | | `study_plan.py` 1,443 · `cli.py` 1,307 · `quick_deck.py` 1,227 · `build.py` 1,042 |
| Largest app files | | `views.test.tsx` 717 · `MindMap.tsx` 514 |
| Imports | `tests/test_architecture.py` graph | 145 modules, 283 imports, 2 cycles (3 and 4 modules), 2 imports from the library into `scripts/` |

**Found on the way:** `quick_deck.py select` stops with `KeyError: 't.lld-concurrency'` on `main`: it looks up low-level-design topics that left
the system-design tree. Nothing calls it any more in the daily run.

## 2 One client, same behaviour

The old and the new code each ran 69 commands (`daily`, the quick deck, the test decks, the sprint decks, the `trellis` command line …) on a
recording of the real collection, with every change to Anki written down and not made ([`scripts/replay.py`](../../scripts/replay.py)). The recording
and the list of commands hold private data and stay on the machine.

| Compared | Old | New |
|---|---|---|
| Log lines (writes to Anki, programs started, web pages) | 7,797 | the same, in the same order |
| Files written by each command, by SHA-256 | | the same, except one deck package, whose zip carries a time |
| Notes of every deck built: id, fields, tags, deck, position; note types | 31,886 fingerprints | the same |

**First comparison: 76 of the 207 output files (three for each command) "differed", all through mistakes in the comparison.** It counted the virtual environment, and files that git ignores were
left over from one command to the next. A third difference was real but not in the code: the LeetCode dashboard trusts a
cache for six hours by its file time, which was not the same in the two copies.

## 3 The new starting point

2026-12-27, 06:10. The work moved from `main` (1c88945e) onto the branch `atlas-lab` (7923d4ba), which is `main` plus a new front end. The "before" of the
final comparison is this commit:

| | Command | Result |
|---|---|---|
| Python tests | `uv run --extra dev python -m pytest -q` | 543 passed, 18.6 s |
| App | `pnpm typecheck`, `test`, `build`, `size` | clean; 576 passed, 4.5 s; first page 63.4 kB |
| App in browsers | `pnpm e2e` | **not run** on this commit: the app is not touched by this work |
| Python size | `wc -l` of the tracked files | `trellis/` 14,571 lines, `scripts/` 15,080, `tests/` 7,187 |
| Largest Python files | | `study_plan.py` 1,443 · `cli.py` 1,331 · `quick_deck.py` 1,227 · `build.py` 1,042 |
| Imports | | 149 modules, 296 imports, 2 cycles of 4 modules each, 2 imports from the library into `scripts/` |

## 4 The core split

The command line and the card renderer in small modules, one reader for the YAML block (change 003). Same recording as run 2.

| | Result |
|---|---|
| Python tests | 609 passed, **3 failed**; `test_quick_plan.py` could not be loaded. All four wait for the planner: its scripts still use the old module names, and its cycle is still there |
| Commands compared | 15 of the 69: the same, except the deck package with a time in it |
| Notes of every deck | 31,886 fingerprints, the same |

**The review broke the command line on purpose in 13 places, and the tests noticed 3.** One of the ten they missed was an option that would have been
ignored in silence: every Anki command would have used the default address. Tests were added until each of the ten turned something red.

## 5 The planner and the core together

The daily planner as a package (change 002), on top of run 4.

| | Result |
|---|---|
| Python tests | 712 passed, 22.8 s |
| Commands compared | 72: 13 output files of 7 commands differ, and every difference is in the list of [PL-5](../../changes/002-planner/specs/planner/spec.md) (retired decks and options, a deck package with a time in it) |
| `daily`, line by line | 2,420 writes and calls the same, in the same order; the quick deck's group is the same and now comes after the day is decided |
| Exit code of `daily` | 0 before, **1 now**: in the lab copy the last job cannot find a git branch. The old code printed that and still said all was well |

**The review broke the planner on purpose in 29 places, and the tests noticed 1.** They checked that a plan had a shape, not that it was the right one. Tests with
worked values were added; 27 breakages of the same kinds were then tried, and all 27 were noticed.

## 6 After

The whole back end after two reviews, against run 3, the starting point. `atlas/` is the same as there, byte for byte.

| | Before (7923d4ba) | After |
|---|---|---|
| Python tests | 543 passed, 18.6 s | 794 passed, 23.5 s; 794 on Python 3.12, 791 and 3 skipped on 3.10 |
| Lines the tests run | 42% of 19,358 statements; `study_plan.py` 15% | 59% of 19,686; `study_plan.py` 83%, `planner/decide/` 90% and more |
| Largest file | `study_plan.py` 1,443 lines, and three more over 1,000 | `ingest.py` 585, the only one over 500 |
| Functions over 80 lines | 22, the longest 279 | 1, a page of HTML |
| Import cycles, imports from the library into `scripts/` | 2 and 2 | 0 and 0 |
| Python lines without tests | 29,651 | **30,574**, and 888 lines of styles and pages moved out of Python; branches 8,035 → 7,639, both without the 318 lines of the company branch, which is new |
| Python lines of tests | 7,187 | 11,057 |
| App: types, unit tests, build | clean, 576 passed | clean, 576 passed |
| App in browsers (Chromium, WebKit, iPhone) | not run | 227 passed, 1.8 min |

**The code did not get shorter.** What was deleted (four retired decks, copies of the same loop, dead branches) was spent on names, signatures and docstrings for the parts.

| Compared with the old code | Result |
|---|---|
| Notes of every deck | 31,886 fingerprints, the same |
| 72 commands on the recording | 17 output files of 8 commands differ, all in the list of [PL-5](../../changes/002-planner/specs/planner/spec.md) or explained in 002's and 003's tasks |
| `daily`, line by line | 2,420 writes and calls the same, in the same order; the quick deck's group the same, later |

**Found late, by running what CI runs:** the tests passed on Python 3.14 and one failed on 3.12, four on 3.10. The commands were right; the tests compared where `argparse` breaks a
line and the last digit of a sum. CI now runs the oldest and the newest Python too. **Found by the second review:** a claim in the spec that was false (deciding did write a file), a job
that could stop the ones behind it, and a card that could lose its home deck if Anki failed in the middle of a move. All three have a test now.
