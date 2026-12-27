# English for the rest of the Atlas (asked for by Chi, 2026-12-27)

State: `uv run python scripts/translate.py status` on a fresh export. What is imported is done; nothing else counts.

How it runs: `cut` writes pieces, a translator (opus, at most three at once, 8 to 10 pieces each, about 10 minutes and
270k tokens) writes the English on `translations/en/GUIDE.md`, the main session reads a sample against the Chinese, imports
what passes and commits. Facts that look wrong go into `translations/SOURCE_ISSUES.md`; they are mended in the Chinese after
the whole run, and their English with them.

Order: 算法题树 and 系统设计 side by side, then the smaller subjects, LLD, Python, pl.
Branch: `atlas-languages`. One pull request at the end of a stretch; merging is Chi's word.

To resume in a new session: export, `status`, `cut` what is left into a folder under `sources/local/`, go on.
