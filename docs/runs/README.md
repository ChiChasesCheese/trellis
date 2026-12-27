# Runs

Every measurement made for a change, oldest first, the failed ones too. Times are Pacific. The machine is an Apple Silicon Mac mini
(macOS 27, Python 3.14, Node 26) that also does other work, so seconds are rough and counts are exact.

| # | Date | Commit | What | Result |
|---|---|---|---|---|
| [1](#1-before) | 2026-12-27 | 1c88945e | everything, before the refactor | all tests pass; one command found broken |
| [2](#2-one-client-same-behaviour) | 2026-12-27 | change 001 | 69 commands replayed, every deck built, old code against new | the same, after two mistakes in the comparison itself |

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

**First comparison: 76 of 69 × 3 files "differed", all through my own mistakes.** It counted the virtual environment, and files that git ignores were
left over from one command to the next. A third difference was real but not in the code: the LeetCode dashboard trusts a
cache for six hours by its file time, which was not the same in the two copies.
