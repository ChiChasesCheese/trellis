# Task: dissolve the `hello-interview` domain (T4)

Chi (2026-11-28): Hello Interview stops being a domain. Its low-level-design material joins `low-level-design`;
everything else becomes the first-level domain `system-design` (the old DDIA domain of that name is retired, the slug
is free). Card ids never change (ADR 0016) — the moves must leave every review attached.

Read: `docs/adr/0016-*`, `docs/explanation/atlas.md`, `CONTEXT.md`, `trellis/restructure.py` (`trellis move`),
`trellis/ledger.py` (`cards.lock`), `skeleton/hello-interview.yaml`, `skeleton/low-level-design.yaml`,
`research/sysdesign/gen.py` (local, builds the merged view `skeleton/sysdesign.yaml`; `deck_moves` sends `s07` and
`tt.lld` to the LLD deck today), `scripts/atlas_project.py`, `atlas.yaml`.

1. **LLD part → `low-level-design`.** Which nodes: the `lld` subtree of hello-interview (problem breakdowns, cross
   patterns), `tt.lld`, and any card whose node is under them (`cards/premium/lld`, `cards/lld`, `cards/cross/lld`,
   `cards/tt/lld` …). Graft those nodes into `skeleton/low-level-design.yaml` as a branch (node ids unchanged; pick a
   title and order that read well in LLD's tree; keep their Anki deck where `deck_moves` put them today if the LLD
   skeleton can express it, else accept the new deck). Then `uv run trellis move <ids> --to low-level-design` (dry
   run first), and `--anki --dry-run` to see the tag/deck changes; apply `--anki` only after the dry run reads right.
2. **The rest → `system-design`.** Rename the domain: `skeleton/hello-interview.yaml` → `skeleton/system-design.yaml`
   (`domain: system-design`, title `System Design`, `vault: domains/system-design`, keep `anki_via: sysdesign`);
   move `vault/domains/hello-interview/` → `vault/domains/system-design/` with plain `mv` (cards, readings, drills,
   cases, clippings, map notes). Update `gen.py`, regenerate `skeleton/sysdesign.yaml`, run
   `scripts/atlas_project.py sysdesign`.
3. **Every reference.** `git grep -n hello-interview` and `domains/hello-interview`: scripts, docs, AGENTS.md,
   skills, `.gitignore` (the locally kept premium files keep their new paths ignored), `atlas.yaml`, research briefs
   that are live instructions (historical build records may keep the old name — say which you left). Wikilinks
   resolve by note name, so they do not change.
4. **Ledger and history.** `uv run trellis ids --update` (domains change, no id disappears), `trellis ids --check`
   0 offences; `uv run python -c "import sys; sys.path.insert(0,'scripts'); import atlas_daily; print(atlas_daily.continuity())"`
   must still report no new loss.

Checks: `uv run trellis --all validate` 0 errors; `uv run --extra dev python -m pytest -q`; `python3 -B
scripts/check_wikilinks.py` (no new dead links); `uv run python scripts/check_design_problems.py --all` 49/49;
`uv run trellis export --check`. Git rule: no git add/mv/rm/stash/commit — plain `mv` only; the orchestrator stages
(with `git add -A`, so renames are detected) and commits. Do not edit `atlas/app/`. Never print private terms. Do not
spawn agents. Report: nodes and cards moved per destination, Anki changes applied (counts), references updated,
anything left with the old name and why, checks output.

## Notes from the orchestrator (2026-11-28)
- Mentions today: `cards.lock` (4,438 — rewritten by `ids --update`), `research/hello-interview/` (146; the research
  area — rename the folder to `research/system-design-bank/` only if no script reads it by path, else leave and say so),
  `research/agents` 12, `research/domains` 7, `tracks/ai-infra-sdet.yaml` 6, `.gitignore` 4, `scripts/` 8 (study_plan,
  plan_evidence, mock_fix, check_design_problems, diagram_queue, knowledge_points, knowledge_tree, review_design_problem),
  `skeleton/llm-inference.yaml` 1. The `trellis/` package names no domain — keep it that way.
- Local, untracked state keyed by the domain name moves with it: `traces/hello-interview.json`,
  `sources/local/**` files that name the domain, `research/sysdesign/gen.py` inputs. List what you renamed.
- `snapshots/*.json` are history: never rewrite them. If a snapshot is keyed by `hello-interview`, make the snapshot /
  export read the old key as `system-design` (one alias map in `atlas.yaml`, `aliases:` already exists) so the Atlas
  history has no break.
- Two other agents are running: one edits `trellis/export.py`, `sanitize.py`, `snapshot.py`, `atlas.py`,
  `scripts/atlas_daily.py`, `tests/test_atlas*.py`, `tests/fixtures/atlas`; one edits `atlas/app/`. Do not edit those
  files; if the alias in the previous point needs code there, write the exact change in your report instead.
- Anki: the hello-interview cards reach Anki through the `sysdesign` view, so the rename itself changes no Anki tag or
  deck; only the LLD move can. A new Anki deck needs Chi's word: if the move would create a deck that does not exist
  today, stop before `--anki` and report the deck names.
