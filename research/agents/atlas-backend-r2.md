# Task: Atlas backend, round 2 — review fixes

Read `research/atlas/CONTRACT.md`, `docs/adr/0014`–`0016`, and the code: `trellis/export.py`, `trellis/sanitize.py`,
`trellis/snapshot.py`, `trellis/atlas.py`, `trellis/hold.py`, `scripts/atlas_daily.py`, `tests/test_atlas*.py`.
Findings below are numbered as in the round-1 code review; each was reproduced.

1. **Scan.** Content reaches git only through the commit-time `private_guard` hook, so CI exports scanned content; say
   so in CONTRACT.md. Add `trellis export --require-scan` (fail when the term file is missing) and use it in
   `scripts/atlas_daily.py`. Scan before writing (in memory), so a hit leaves no tainted output.
2. **Company words in content.** `export --check` also reports company words (folders + aliases) found in published
   titles, summaries, card text and reading titles, per domain, with counts and the first ids — a report, not a failure
   (the subject itself, e.g. Snowflake internals, is legitimate). `atlas.yaml` may list `deny_words:` that do fail the
   export when found in published content.
3. **Entity bypass.** Stop shielding `&`; let nh3 normalise entities. Test `java&#115;cript:`, `&#x6A;avascript:`,
   `jav&#x09;ascript:` in `href` and `src`.
4. **Code protection.** Tokenise card Markdown with `markdown-it-py` (add it): sanitise HTML tokens with nh3; code
   spans and fences are escaped as code, never passed through as raw HTML. Fix the test that encoded
   `~~~\n<script>…` surviving as raw HTML: it must survive only as code text. Tests: a fence inside an HTML block,
   inline code inside HTML, an indented fence.
5. **rmtree guard.** `export()` refuses an `out` that is the repo root or contains it, and a non-empty folder without
   a `site.json`; test `--out .`.
6. **Wikilinks vs code.** Rewrite `[[x]]` only outside code; `[[nodiscard]]`, `[[ -f x ]]`, `a[[0,1]]` survive in code.
7. **One source for sealing.** Compute `sealed` in export from the exported holds (with `seals_at`), derive the flag
   from that, and never ship a node that is both `ready` and sealed; the Snapshot stops writing a `sealed` flag (or it
   is ignored). Test the invariant over the fixture and the real export.
8. **Per-domain snapshot date.** `snapshot_date` is null for a domain the Snapshot lacks.
9. **Daily from published cards.** `daily.json` counts only reviews of published cards (and their `from::` notes),
   per day, via AnkiConnect review queries in the snapshot; still capped at 182 days.
10. **`atlas_daily.py`.** Sync Anki first (retry while busy); no `pull --rebase --autostash` — commit by path, push,
   and if the push is rejected report it and stop; `--dry-run` writes nothing (snapshot to a temp dir);
   `continuity()` copies the `-wal` file too, and keeps the highest count seen until `--ack` resets it, so a second run
   still warns.
11. **Definitions from constants.** `DEFINITIONS` text is formatted from `hold.py`'s constants.
12. **replaces + test sets.** A replacing card inherits the old id's test-question history (sha1 rule) too.
13. **Per-branch card files.** Also write `d/<id>/cards/<top-level branch id>.jsonl` and list them in the domain file
   (`card_files: {branch id: path}`), keeping `cards.jsonl` for agents; schema + CONTRACT.md updated (additive).
14. **Tests that would pass on a broken implementation** — replace `test_sealed_by_uses_the_published_hold` and
   `test_sealed_counts_agree` with independent expectations from the fixture's known states.

Checks: `uv run --extra dev python -m pytest -q`, `uv run trellis --all validate`, `uv run trellis export --check`,
`uv run trellis export --out /tmp/atlas-r2 --require-scan` on the real repo; regenerate `tests/fixtures/atlas` with
`scripts/atlas_fixture.py`. No git add/mv/rm/stash/commit; Anki read-only; do not edit `atlas/app/`, card files,
or `trellis/cli.py` beyond the export flags (another agent adds `ids`, `retire`, `move` subcommands there — coordinate by
editing only your own functions). Do not spawn agents. Report per item, test count, and the three least certain points.
