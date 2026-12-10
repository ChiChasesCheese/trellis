# Task: one card format across the published domains (B8)

Chi (2026-11-28): the cards behind the Atlas are normalised — one format, no filler, Chinese shown, no company framing,
every card traceable. Deck rules in `AGENTS.md` § "Deck rules set by Chi in 2026-11" are the standard; the tools exist:
`scripts/card_normalize.py` (fold-source, fold-tail, …), `scripts/plain_style.py`, `trellis/cards.py` `leans_on_source`,
`scripts/card_len.py`, `scripts/term_order.py`, `scripts/anki_refresh.py` (pushes edited fields, keeps scheduling and the
`Note`/`NoteAnswer` fields).

1. Write `scripts/check_card_format.py [--published] [<domain> ...]`: for every card of the domains `atlas.yaml`
   publishes (tracked files only), report and count by rule:
   - frontmatter: `id`, `node`, `type` present; id = filename; no unknown keys (list what exists first, then decide);
   - shown language: a `lang: en` domain without `show: zh` is flagged; an English card in a `show: zh` domain without
     its `## Q zh`/`## A zh` (or cloze zh) section is flagged;
   - company framing in the text a learner reads (company names as the frame of the question, "TikTok 变体", "高频",
     interview-frequency marks) — company facts belong in tags; the subject itself (Snowflake internals, Kafka) is fine;
   - unfolded citations or interview tails (what `card_normalize.py fold-source|fold-tail` would change);
   - `leans_on_source` phrases ("前面提到", "上文", "the article") — a card stands alone;
   - empty answer, answer over 700 CJK characters (`card_len.py`), duplicate question text inside a domain.
   Exit non-zero when any count is above 0; `--json` for a machine report.
2. Run it; apply the mechanical fixes with the existing tools; fix the rest card by card (rewrite only the offending
   line; keep meaning; Chinese prose, English terms in parentheses). Do the `sysdesign`/hello-interview cards last and
   only after the DDIA migration has landed (check `git log -1 -- research/domains/system-design/MIGRATION.md`).
3. Push edited fields to Anki with `scripts/anki_refresh.py <domain>` (it never moves cards or touches scheduling).
4. Add the check to `docs/reference/checks.md` and to CI (`.github/workflows/ci.yml`, cheap job, published domains).

Checks: the new script exits 0 on all published domains; `uv run trellis --all validate` 0 errors; pytest green;
`python3 -B scripts/check_wikilinks.py` no new dead links. Do not commit; do not spawn agents. Report counts per rule
before and after, the cards rewritten by hand (ids), and anything you chose not to change.
