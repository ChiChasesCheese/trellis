# Architecture

Trellis is a skeleton-constrained knowledge base: a YAML mind map decides what exists, the Obsidian vault holds the content,
Anki is the build target for spaced repetition. Vocabulary: `CONTEXT.md`.

## From skeleton to Anki

| Step | Command | Output |
|---|---|---|
| 1. Declare | author `skeleton/<d>.yaml` | what exists, in what order (ADR 0002, 0005) |
| 2. Fill | cards, readings, drills in the vault | content hung on leaves |
| 3. Check, map | `validate`, `sync` | map notes: topic, reading, card in one graph |
| 4. Build | `build` | `dist/<d>.apkg`, cards numbered in Sequence (ADR 0010) |
| 5. Publish | `anki-push` | Anki and AnkiWeb, then the phone |
| 6. Learn | `pull` | `traces/<d>.json`, the review history |
| 7. Decide | `brief`, `feed`, `grow` | what to do next, new cards for weak leaves (ADR 0009) |

- **Skeleton** is the only source of truth for what topics exist, their order and prerequisites (`requires`). A skeleton's
  `vault:` line says where its content lives (ADR 0008); the slug is the identity in card ids, Anki decks and traces.
- **Cards and readings** are plain markdown attached to leaves; **drills** train producing an answer. Ordinary wikilinks
  connect them. Cards open the reading in Obsidian (ADR 0001).
- **Content comes in three ways**: written from the field (ADR 0002), digested from a corpus (`corpora/` -> `sources/` ->
  `pipeline/`, ADR 0006), or distilled from a codebase as cases (`codebases/`, ADR 0003). LLM steps are prompt out, JSON in:
  `triage` / `digest` / `grow` write prompts, `accept` / `--import` validate the answer before touching the vault.
- **The loop** pulls review history into `traces/` (ADR 0004), seals leaves whose prerequisites do not hold (ADR 0005) and
  waits for a verdict before acting again (ADR 0009).

## The code

One direction: a module may import what is below it, never what is above. [`tests/test_architecture.py`](../../tests/test_architecture.py) reads every import and fails
on a cycle, on an arrow that points up, on a file or a clock read where the plan is decided, and on a module or function that grows past the limit ([ADR 0022](../adr/0022-commands-call-the-planner-the-planner-calls-the-library.md)).

| Layer | What | Changes when |
|---|---|---|
| `scripts/` | commands. The planner's hold the command line and, for the morning run, the order of the steps; the tools for LeetCode data and one-off checks still hold their own logic | a command is added |
| `planner/` | the author's daily planner | the author studies differently |
| `trellis/` | the library and the `trellis` command | the formats or Anki change |

**Inside `trellis/`**, the places people look for first:

- `skeleton.py`, `cards.py`, `readings.py`, `drills.py`: read the files and say what is wrong with them. All use `frontmatter.py` for the YAML block.
- `cli/`: one module per group of commands. A command's options stand beside its handler; nothing else lists the commands.
- `render/`: from a card's Markdown to its HTML, one step per module (outline, code, diagrams, links, examples), and the note types. `build.py` packs the deck.
- `anki.py`: the only place that talks to AnkiConnect. It cuts long requests into batches.
- `traces.py`, `hold.py`, `sequence.py`: the review history, what is remembered, and the order of new cards.
- `export.py`, `atlas.py`, `atlas_schema/`: the JSON the Atlas reads ([its own page](atlas.md)).

**Inside `planner/`**, each step may use only the ones before it ([ADR 0023](../adr/0023-the-planner-decides-before-it-writes.md)):

| Step | Does | Never |
|---|---|---|
| `model/` | days, dates, budgets: plain functions and data | reads a file |
| `inputs/` | reads the config, the vault, the history, the collection; may build a deck in a temporary folder to read it | changes Anki or a project file |
| `decide/` | today's plan, as a value | reads or writes anything |
| `report/` | the page, the dashboard, and the line the day adds to the history | changes Anki |
| `apply/` | moves cards, sets limits, writes what tomorrow's run starts from | picks what is studied |
| `quick/`, `questions/` | the two kinds of test deck: their cards, checks and pages. They push their own new notes | touch the daily plan |

`quick_day.py` stands above the layers: it runs read and decide in order for the two commands that need both.

A change to what is studied is a change in `decide/`, tested with an invented vault. How a write reaches Anki is `apply/`, checked by
[replaying a recording](../../scripts/replay.py): every write is logged, none is made.

## Vault vs research

Two areas (ADR 0011):

| Area | Path | Holds | Rule |
|---|---|---|---|
| Learning | `vault/` | what Chi studies or practises with | no sources, confidence, ledgers, agent talk (`proposals/WRITING_RULES.md`) |
| Research | `research/companies/<co>/`, `research/agents/`, `proposals/` | sources, catalogs, provenance, checkpoints, task files, pipeline JSON | never inside `vault/` |

The vault is opened in Obsidian, so everything in it must read as a study page; `scripts/plain_style.py` enforces the
machine-checkable half. Runnable practice (problem tests, `drill.py`) stays in the kit; authoring tools move to research.
Company kits are plain notes, not trellis domains; their general topics are domain branches or `core/<topic>/<co>/`.

## Sync: Obsidian Sync, the server's Git plugin and agents

1. Agents push to GitHub `main`.
2. The Git plugin in chi-mini's Obsidian pulls into `~/Code/trellis/vault` every 5 minutes.
3. Obsidian Sync carries the vault from chi-mini to the phone and laptop.
4. Edits made on the phone or laptop come back to chi-mini through Sync and wait there uncommitted; auto commit is off
   (state and reason: `docs/how-to/obsidian-sync.md`).

- Agents work in the repo and merge to `main`; they never write into another vault.
- chi-mini is the always-on hub: its Obsidian runs the Git plugin on `vault/` only (pull 5 min, no auto commit,
  rebase), and Obsidian Sync carries the vault to the phone and laptop.
- Only one machine runs the Git plugin's auto commit against a Sync-connected vault; elsewhere set the interval to 0 or use
  Sync alone. Card links name the vault and address notes by name, so they work wherever the vault root is (ADR 0001;
  the current remote vault name is in the sync how-to).
- Anki is separate: `anki-push` runs on a machine with desktop Anki and AnkiConnect.

Setup and state: `docs/how-to/obsidian-sync.md`. Decisions: ADR 0001, 0007, 0008, 0011.
