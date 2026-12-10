# Task: implement the Atlas contract additions (backend half)

Read: `research/atlas/CONTRACT.md` (the spec — implement exactly), `docs/adr/0014-*.md`, `docs/adr/0015-*.md`,
`CONTEXT.md` § The Atlas and § The loop, `trellis/atlas.py`, `trellis/snapshot.py`, `trellis/export.py`,
`trellis/hold.py` (reuse `assess`, `bearing`, `LeafStanding`, constants — do not reimplement), `tests/test_atlas.py`,
`atlas.yaml`.

Do:
1. Snapshot: per-node `judged`, `due`. (`due`: a card whose Anki `queue` is review/learn and `due` day ≤ today — read
   how `trellis/anki.py` builds a Trace; extend the trace fields it keeps only if needed.)
2. Export: `site.json`; node fields `bearing`, `ready`, `sealed_by`, `required_by`, `judged`, `due`; domain `next`;
   index counts; daily capped at 182 days; sanitising with `nh3` (add it with `uv add nh3`; write the allowlist as data
   in one place); tag allowlist; deterministic output; private-term scan of the written files (import
   `scripts/private_guard.py`'s `terms()`/`pattern()` the way `scripts/atlas_project.py` does; never print a term).
3. Schemas: update `trellis/atlas_schema/*.schema.json` (+ new `site.schema.json`); add `jsonschema` to the dev extra if
   it is missing; a pytest test validates every file of a real export of the fixture against its schema.
4. `scripts/atlas_fixture.py` → `tests/fixtures/atlas/` (committed): synthetic skeletons, cards and a synthetic
   snapshot as CONTRACT.md § Fixtures lists; regenerate with one command; a test asserts the fixture is up to date
   (regenerate into tmp and diff).
5. Tests for: ready rule (prereq without hold blocks; prereq holding allows; studied leaf is not ready; uncovered is not
   ready), weak order = assess order, top-5 caps, sealed counts, sanitiser (hostile HTML removed, inline SVG kept),
   tag allowlist, daily cap, determinism (export twice → identical), no-snapshot state, private-term scan (fake term
   file via monkeypatch).
6. `atlas.yaml`: add a `site:` block (title Trellis, expand_depth 2, sort studied, show_next true); document it in the
   file header. `docs/reference/cli.md`: mention `site.json`.

Checks: `uv run --with pytest python -m pytest -q` green; `uv run trellis --all validate` 0 errors; `uv run trellis
export --out /tmp/atlas-check` runs on the real repo and `uv run trellis export --check` too.
Do not touch Anki beyond read-only calls; do not commit; do not spawn agents. Another agent is writing the frontend in
`atlas/` and the DDIA migration agent edits `research/sysdesign/gen.py`, hello-interview cards and
`atlas/skeletons/sysdesign.yaml` — stay out of those. Report: files changed, test count, the real export's `next` for
two domains, and the three things you are least sure about.
