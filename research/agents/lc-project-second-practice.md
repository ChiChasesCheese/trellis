# Task: LC Project — write the four missing second practices (source only, no deal)

Chi (2026-11-28): "LC Project 那个卡你也可以动了，可以补". `research/decks/lc-project/second_practice.json` (or wherever
`scripts/lcp_plan.py` reads it — see its docstring: `6 第二次练`, "every point is practised at least twice") marks four
second practices as `todo`: keyword-user-blocklists, stack-trace-stream, tool-call-agent, reservation-service.
Ten sample cards for them exist, unverified: `sources/local/plan/lcp-samples.html` (their source data is wherever the
previous agent wrote it — look under `sources/local/plan/` and `/Users/chiserver/.claude/jobs/1df8e70a/tmp/`).

1. **Find the format.** Read `scripts/lcp_plan.py`, `scripts/company_deck.py` (deal), `scripts/lcp_quick.py`, and how an
   existing *written* second practice is stored and reaches Anki (look at one that is not `todo`, e.g. for projects 03,
   08, 09, 16). Second practices come "from the bank or another domain": they may be vault cards on some leaf, or
   lc-project card lines. Use exactly the existing mechanism; write down which one in your report.
2. **Verify the ten samples card by card** (writer → verifier rule): each claim checked against primary sources (Python
   docs for casefold / unicodedata; for the agent-loop and data-repair cards, the project's own README and tests under
   `vault/interviews/core/` or wherever the LC Project workspaces live — grep the project slug). Fix or drop any card
   that is wrong, vague or not tied to that project's point; add cards so each of the four todo items has 2–4 good ones.
   Rules: `proposals/WRITING_RULES.md`, AGENTS.md deck rules (remove filler; Chinese prose, English terms; self-contained).
3. **Write them into the source** the mechanism uses, with ids that follow the existing scheme, and flip the four `todo`
   markers. Run the checks the mechanism has (`trellis --domain <d> validate` if they are vault cards,
   `scripts/check_card_format.py`, `trellis ids --update` then `--check`).
4. **Do not deal and do not touch Anki.** Run `uv run python scripts/lcp_plan.py --dry-run` (that exact flag only — the
   script runs for real on any other argument) and report what the next deal would add and which decks it would create.

Checks: `uv run trellis --all validate` 0 errors; `uv run --extra dev python -m pytest -q` green; `uv run trellis ids
--check` 0 offences. Git rule: no git add/mv/rm/stash/commit. Do not edit `atlas/`, `trellis/`, `tests/`. Never print
private terms. Do not spawn agents. Report: the mechanism, cards kept/fixed/dropped/added per item with their ids, the
dry-run's additions and new decks, and the three least certain points. Update the sample page
`sources/local/plan/lcp-samples.html` with the final cards (`scripts/card_gallery.py`).
