# Atlas program — plan, review gates, checkpoint

Chi's goal (2026-11-28): a productised page — for him and anyone who adopts Trellis — that shows what has been
learned, what is left, the whole map of the field, and where to push next, following what learning research says works;
frontend fully decoupled from the backend and built from components; backend support and card normalisation finished;
everything tested; iterate and cut whatever does not earn its place. No filler anywhere (− redundancy, + hierarchy).

Vocabulary: `CONTEXT.md` § The Atlas (Atlas, View, Reach, Snapshot) and § The loop (Hold, Weakness, Sealed, Bearing).
Decisions: ADR 0014. Design skills installed at user level: `interface-design`, `ui-ux-pro-max`.

## Architecture (the one rule: the site reads only the contract)

```
vault + skeletons + atlas.yaml ──trellis export──▶ atlas-data/ (JSON + .md + schemas, versioned)
Anki ──trellis snapshot──▶ snapshots/<date>.json ─┘          │
                                                             ▼
                                            atlas/ (Vite + TypeScript + Preact) ──build──▶ dist/ ──▶ GitHub Pages
```

- `atlas/` never imports Python and never reads the vault. Its only input is a data URL (default `./atlas-data/`,
  override `?data=`), so another person's export works unchanged.
- The contract is the seam: JSON Schemas in `trellis/atlas_schema/` are the source; `atlas/` validates fixtures against
  them in its tests (ajv), so a contract change breaks the frontend tests, not the page.
- Everything the page shows that is a judgement (weak, ready, sealed, what next) is computed by the backend and shipped
  in the contract. The frontend only draws.

## What the page does (core only)

1. **Overview** (landing, the HR minute): one line of totals; the domain catalogue (sortable: studied, reach, cards,
   leaves, order); a 26-week activity heatmap. Focal element: the catalogue's strips.
2. **Domain** (`#/d/<domain>`): mind map (markmap, fold depth configurable) ⇄ tree table (the accessible view);
   reading pane: node path, summary, strip, studied / cards, retention, children, cards (front, back on request).
3. **Next** (per domain, learning science): three short lists computed by the backend —
   - 先补 — Weaknesses (studied, slipping) ranked by Bearing: repair what most else rests on (ADR 0005/0009).
   - 可以开始 — the ready frontier: unstudied leaves whose prerequisites hold, in study order (mastery learning,
     prerequisite sequencing).
   - 等前置 / 待写 — sealed leaves and uncovered leaves, as counts with a link.
   Retention vs reach shown side by side (calibration: "seen" is not "known").
4. **Present** (`#/present/<domain>`): full-screen walk through the top branches along the map (← → keys, swipe),
   each stop: title, summary, strip, children.
5. **Relation graph**: behind a button, lazy-loaded (3d-force-graph), prerequisites as directed links.
6. **Agents**: `llms.txt`, `index.json`, per-domain `.md` and `cards.jsonl` (already in the contract).

Cut on purpose: streaks, badges, scroll animation, a landing hero, 3D by default.

## Work packages and acceptance

| id | what | done when |
|---|---|---|
| B1 | `atlas.yaml`: 10 more domains (kafka, cdn-content, llm-inference, ai-literacy, ai-eng, ml-system-design, test-release, sr-craft, under-the-hood, psych); `site:` block (title, expand_depth 2, sort studied) → `site.json` | `export --check` lists 25 domains; schema + test |
| B2 | contract adds per node `bearing`, `ready`, `sealed_by`; per domain `next` {weak[], ready[], sealed, uncovered} with reasons; computed in export from snapshot + skeleton | pytest covers ranking, ready rule, sealed rule |
| B3 | snapshot runs in the daily job (`study_plan.py daily` end), snapshot file committed by the job | one dry run on chi-mini |
| B4 | traceability: `src::<card id>` on 碎片速刷 and 算法模式识别 notes (backfill + generators), snapshot counts them | ≥95% of those notes tagged; test |
| B5 | Anki: retire 179 replaced tiktok-lc notes (backup first), move 77 rehomed notes to under-the-hood, `lc_tags.py --apply` | counts verified after sync |
| B6 | LC Project: its cards get vault sources and ids; the 36 `lcp-*` LLD cards reach Anki | `card-sources` audit shows 0 orphans for 8 LC Project |
| B7 | DDIA migration (agent running): review, commit, push new 系统设计 cards to Anki | validate 0; cards in deck |
| B8 | normalisation of published domains: one format per card (frontmatter keys, Chinese shown, no company framing in text, sources/tails folded, no `leans_on_source`), duplicate notes resolved | a gate script reports 0 on all published domains |
| B9 | the four private_guard files resolved | none left ignored |
| F1 | `atlas/` app: components (Catalogue, Strip, MindMap, TreeTable, ReadingPane, CardStack, Heatmap, NextPanel, Present, RelationGraph), hash routing with deep links, light/dark, mobile | `pnpm test` (vitest) green; `pnpm build` < 300 kB JS before lazy chunks |
| F2 | e2e: Playwright script covering overview → domain → node → card flip → search → present → mobile | runs headless locally and in CI |
| D1 | GitHub Actions: export + build + deploy to Pages on push to main; `.github/workflows/atlas.yml` | site reachable at chichasescheese.github.io/trellis |
| R1 | adversarial review rounds: code (correctness, decoupling), design (interface-design:design-review), UX/a11y (ui-ux-pro-max checklist) | each round's findings fixed or answered; repeat until a round finds nothing important |

Order: B1+B2 (contract) → F1 against fixtures in parallel with B3–B9 → F2 → D1 → R1 rounds.
Agents: sonnet, ≤3 at once, one folder each, briefs in `research/agents/`; the orchestrator reviews and commits.

## Review round 1 (adversarial, 2026-11-28) — what changed

- Security: card HTML/SVG is sanitised at export (nh3 allowlist incl. svg) and again in the client (DOMPurify); a CSP
  (`script-src 'self'`); `?data=` same-origin only unless a visible "external data" banner; an XSS fixture tested in
  vitest and Playwright. Mermaid fences render lazily in the client (code shown until loaded).
- Learning science, kept to what the Snapshot can compute: Reach; Hold labelled as a proxy (interval-based, not
  measured recall; no "calibration"); Weakness ranked by the existing `urgency` (reuse `assess().weaknesses()`); the
  ready frontier = leaf with cards, `studied == 0`, not sealed, every `requires` holding ≥ SEALS_AT (no evidence ≠
  holding), ordered core → skeleton order, top 5 per domain; `judged` and `due` per node added to the Snapshot.
  Thresholds ship in `site.json` so the page can explain them. `next` shows when `site.show_next` (default true).
- Privacy: the published daily file is capped at 26 weeks; export scans its whole output with the private-term
  pattern when the term file exists and fails on a hit; tags pass an allowlist (not a strip list).
- Decoupling: fixtures generated by `trellis export` from a synthetic skeleton (`tests/fixtures/atlas/`), validated by
  pytest (jsonschema) and vitest (ajv); schema policy additive = same major, breaking = new major, the client refuses
  an unknown major with a message; "no learning data" (no snapshot) is a first-class, tested state; export is
  deterministic (run twice, diff). ADR 0015 records the stack.
- Scope: 3d-force-graph cut (requires / required-by lists instead); cal-heatmap cut (hand SVG); fonts self-hosted
  (@fontsource), CJK from the system; tree table is the default view on phones, the mind map second; Present stays
  (Chi asked for it) but after the core. JS budget: initial route ≤ 150 kB gzip, checked by a script.
- Order: contract (B2) → F1 core and B4 in parallel → B7 lands → projection rerun → B6, B8 (sysdesign last) → B3 → F2,
  D1 → at most 2 review rounds.


## Milestone: identity is tooling, Hello Interview dissolved (Chi, 2026-11-28)

Goal: after today only small changes are ever needed — restructures move cards, never rebuild them, and no step can
silently lose review history.

| id | what | done when |
|---|---|---|
| T1 | **Card ledger** `cards.lock` (committed): every card id ever built, its domain, and its fate (live, retired, replaced by). `trellis ids --check` fails when a once-live id is neither in the vault, nor retired with a reason, nor named in some card's `replaces:`; `trellis ids --update` records new ids. In CI. | test: deleting a card file fails the check; listing it under `replaces:` or `trellis retire` passes |
| T2 | **Anki safety layer**: one module for every Anki mutation that can lose history. `trellis retire <id>...` archives (suspend, move to 📦 其他::归档, tag `trellis::retired`, ledger updated); deleting a note with any review is refused unless an exported backup is written first and `--lose-history` is given. | tests with the fake Anki; grep shows no other `deleteNotes` on cards |
| T3 | **`trellis move <id|glob>... --to <domain>[:<node>]`**: moves card files between leaves and domains, ids unchanged, node checked; `--anki` re-tags and re-decks the notes (history stays). Also moves readings/drills by id. | tests; used for T4 |
| T4 | **Dissolve `hello-interview`**: its LLD material (premium/lld, lld, cross/lld, tt.lld) → `low-level-design` (grafted as a branch, node ids unchanged); everything else → the domain renamed `system-design` (`vault/domains/system-design`, `skeleton/system-design.yaml`, `anki_via: sysdesign`); `sysdesign` (the merged view) and the Atlas follow; every script, doc and link that names hello-interview updated. | validate 0, wikilinks 7, pytest, export --check, ledger check; Anki: tags/decks follow, `continuity()` unchanged |
| T5 | **Stable surfaces documented**: `docs/explanation/atlas.md` — the four seams (vault files, ledger, contract, app) and the small changes each allows without a rebuild (add a domain: skeleton + one line in atlas.yaml; add a view: one component; add a field: additive contract; move cards: `trellis move`). | page exists; checks list updated |

## Checkpoint

- Done: ADR 0014; export/snapshot (phase 1); public projection of 系统设计; whitelist 15 domains; premium, bagu, 0x3F tree
  public; clippings/traces/diary/personal docs out of git; basketball removed; LeetCode sources unified; Markets/Quant
  cards in vault (Anki ids tagged); design skills installed; prototype `sources/local/plan/atlas-samples/atlas.html`.
- Running: DDIA migration agent.
- Next: plan review (adversarial), then B1+B2.
