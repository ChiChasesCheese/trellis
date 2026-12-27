# CLI reference

Generated from `uv run trellis --help` and each subcommand's `--help` (2026-10-23). Run `uv run trellis <cmd> --help` for the
current text.

```
trellis [--root ROOT] [--domain DOMAIN] [--all] <command> ...
```

Global options (also accepted after the subcommand): `--root ROOT` project root (default cwd); `--domain DOMAIN` domain slug
(default: the only skeleton); `--all` run over every skeleton in `skeleton/`.

## Vault and cards

| Command | Options | What it does |
|---|---|---|
| `validate` | | check skeleton, cards, readings, drills |
| `sync` | | regenerate Obsidian map notes and corpus notes |
| `build` | `-o OUTPUT`, `--force`, `--lang LANG`, `--corpus CORPUS`, `--vault-name NAME` | compile the vault into an Anki `.apkg` (`dist/<domain>[.<lang>].apkg`); `--lang` renders translations (ids unchanged); `--corpus` only cards written from that corpus; `--force` builds despite rewritten-looking translations |
| `clip` | `--node NODE` | archive readings' pages as markdown in the vault (needs `--extra clip`) |
| `stats` | | card counts and leaf coverage per branch |
| `path` | `--weeks N` | write the linear study path into the vault |
| `steps` | `-o FILE`, `--branch ID`, `--pending`, `--check`, `--import FILE` | per-leaf card order: no option lists leaves without one; `-o` writes a prompt; `--import` lands `{leaf: [card ids]}` as `step:` lines; `--check` validates only |
| `scaffold NODE` | `-n COUNT`, `-o OUTPUT` | emit an LLM prompt for a node (no language rules; prefer `digest` / `grow`) |
| `import FILE` | | import LLM-generated JSON as cards |
| `adopt [NAME]` | `--title`, `--force`, `--anki DECK`, `--prefix`, `--anki-url` | turn a correctly formatted vault folder into a domain (no name lists adoptable folders); `--anki` adopts a deck that lives only in Anki |

## Corpora, codebases, growing content

| Command | Options | What it does |
|---|---|---|
| `ingest CORPUS` | `--retry` | fetch / parse `corpora/<id>.yaml` into `sources/archive/` and `sources/outlines/`; `--retry` re-attempts failed chapters |
| `seed CORPUS` | `-o OUTPUT` | prompt that drafts a skeleton for a subject that has none (ADR 0006) |
| `triage NAME` | `--kinds`, `--lens`, `--prefix`, `-o OUTPUT` | triage prompt for a codebase (`codebases/<name>.yaml`) or an ingested corpus |
| `accept FILE` | | validate a proposal (seed, corpus, codebase) and write what it accepts |
| `digest CORPUS` | `--status` (default), `--next`, `--leaf ID`, `--import FILE`, `-n COUNT`, `--budget CHARS`, `-o OUTPUT` | write cards from a corpus leaf by leaf |
| `grow` | `--next`, `--leaf DOMAIN:ID`, `--import FILE`, `-n COUNT`, `--budget CHARS`, `-o OUTPUT` | cards where the loop says it pays; imported cards are tagged `grown` |

## Anki and the review loop

| Command | Options | What it does |
|---|---|---|
| `anki-push` | `--lang LANG`, `--apkg PATH`, `--anki-url URL` | build, sync AnkiWeb, import, align, sync again (needs desktop Anki + AnkiConnect) |
| `anki-align` | `--anki-url URL` | move cards to the decks and positions the skeleton defines; delete stale empty decks. A card sitting in a numbered top-level deck (`2 算法模式识别`, `5 系统设计高频题`, ...: the planners' decks) whose target deck is under a different top-level deck stays put; moves within one top-level deck still happen |
| `pull` | `--anki-url URL` | read review history into `traces/<domain>.json` (the only command that asks Anki a question) |
| `snapshot` | `--date YYYY-MM-DD`, `--anki-url URL` | read Reach, Hold and the daily review counts (reviews of published cards only) into `snapshots/<date>.json`: per-node aggregates, nothing finer than a day (needs Anki; the Atlas's only such step, ADR 0014) |
| `export` | `--out DIR` (default `atlas-data`), `--check`, `--require-scan` | write the Atlas data contract (`index.json`, `site.json` from the `site:` block of `atlas.yaml`, `d/<domain>.json` with each domain's `next`, `cards.jsonl`, `daily.json`, `history.json`, `schema/`; shapes in `research/atlas/CONTRACT.md`) from `atlas.yaml`, tracked skeletons and cards, and `snapshots/`; card text is sanitised and the written files are scanned for private terms (a hit fails the export, and nothing is written: the scan runs in memory first; `--require-scan` also fails when there is no term list); the export refuses an `--out` that is, or holds, the repository, and a folder that has files but no `site.json`; `--check` prints every subtree and card left out and the company words found in published titles, summaries, cards and reading titles (a report; `deny_words` in `atlas.yaml` fail the export and make `--check` exit 1), and writes nothing |
| `ids` | `--update` or `--check [--against REF]` | the card ledger `cards.lock` (ADR 0016): `--update` adds every live tracked card id and marks ids named by a card's `replaces:` as replaced, never deleting a line; `--check` (CI) fails when a card that was live is gone from the vault without being replaced or retired, when two live cards share an id, or when a live card is named by `replaces:`; `--against REF` also fails when a line of `cards.lock` as of the git ref is gone (CI passes the push's parent, all zeros skips). Card records outside `vault/` that carry an `id` (`research/decks/*/cards/`) count; a card file under `research/retired/` is accounted for and `--update` marks its line `retired` |
| `retire ID_OR_GLOB...` | `--reason TEXT` (required), `--dry-run`, `--no-anki`, `--anki-url URL` | retire cards without losing history: archive their notes in Anki (suspend, move to `📦 其他::归档`, tag `trellis::retired`; where each card came from is kept in `sources/local/audit/archive/trellis-retire.json` for `scripts/anki_archive.py --restore trellis-retire`), move the file to `research/retired/<domain>/`, mark the ledger line `retired` with the reason. Each card is finished (Anki, file, ledger line) before the next, the Anki sync comes last and only warns when it fails, and running the same command again resumes: a card whose file is already under `research/retired/` is accepted. `trellis anki-align` leaves retired cards in the archive deck |
| `move ID_OR_GLOB...` | `--to DOMAIN[:NODE]` (required), `--kind card\|reading\|drill`, `--anki`, `--dry-run`, `--anki-url URL` | move files to another leaf or domain with ids unchanged; with `:NODE` the node is set, without it the current node must exist in the target skeleton (or its Anki view); a move that would leave a card on an unknown node is refused before anything changes; `--anki` re-tags the notes `<domain>::<node path>` and moves their cards to the target's deck (`addTags`, `removeTags`, `changeDeck` only), but a card changes deck only when it sits in the deck its old node gives under the old skeleton (own decks and deck moves included); a card a daily script or a test deck took elsewhere keeps its deck and is only re-tagged (and `anki-align` leaves it there, see above); when the old deck cannot be worked out (old skeleton or node missing) the output says `old deck unknown: N, re-tagged only`; new file texts and every plan are checked before the first Anki change, then Anki, then each card's file and ledger line in turn, then sync; the ledger's domain column follows. After a crash, run the same command again: a card already at its destination skips the file move and Anki calls already done are not repeated |
| `brief` | `--print` | write `vault/Brief.md`: what to do next, ranked across domains |
| `feed` | `-n LIMIT`, `--include-sealed` | print the filtered-deck recipe for one interleaved stream; sealed leaves held back unless `--include-sealed` |
| `serve` | `--port PORT`, `--no-open` | open the local Workbench page |
| `atlas-serve` | `--port PORT`, `--dist DIR`, `--anki-url URL` | serve the built Atlas on this machine; what is marked there can be written into the running Anki ([ADR 0020](../adr/0020-marks-made-on-the-page-become-reviews-in-anki.md)) |

Common recipes: `docs/how-to/build-and-push-anki-decks.md`. Design background: ADRs 0004-0010.

## Card frontmatter: `replaces`

`replaces: [<old card id>, ...]` on a card that took over from retired cards (a restructure). The Snapshot counts the card as studied, and merges the traces (reps and lapses summed, interval the minimum), when a note tagged `id::<old id>` or `from::<old id>` has reviews, as well as its own.
`validate` fails when a replaced id is still a live card in the same cards folder, so a restructure never double-counts or drops history.
