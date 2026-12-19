# Trellis

**A study system that treats knowledge like a codebase.** One YAML mind map per subject decides what exists and in
what order; the content is plain Markdown in an Obsidian vault; a Python CLI validates it like a compiler and builds
spaced-repetition decks for Anki. Review history flows back in and decides what to study, or write, next.

[Live Atlas](https://chichasescheese.github.io/trellis/) · [User guide](docs/guide.md) ·
[Architecture](docs/explanation/architecture.md) · [Design decisions](docs/adr/) · [CLI reference](docs/reference/cli.md)

## Why

Flashcard tools treat cards as a flat bag. After a few thousand cards that bag rots: duplicates, cards that assume
something you have not learned yet, topics nobody covered, and no way to tell which gap matters. Trellis inverts it:
the **skeleton** (a mind map with prerequisite edges) is the source of truth, and everything else is checked against it.

- Decks, ordering and the Obsidian graph are **derived** from the skeleton, so new cards always arrive in
  prerequisite order.
- A card that points at a missing topic, a duplicate id, a prerequisite taught after it, or a topic with no cards is
  a **build error or warning**, not silent rot; further gates catch a term used before it is taught.
- **LLM output is fenced in**: prompts are generated per topic (its scope, its siblings marked out of scope, the cards
  to avoid duplicating), and the model's JSON is validated against the skeleton before a file is written.
- **Card identity outlives restructuring**: every card id is recorded in a ledger (`cards.lock`), so moving or
  splitting a subject never silently drops review history.

## How it works

```mermaid
flowchart LR
  S["skeleton/*.yaml<br/>what exists, in what order"] --> V["vault/<br/>cards, readings, drills (Markdown)"]
  C["corpora/ and codebases/<br/>books, web pages, real code"] -->|ingest, triage, digest| V
  V -->|validate, build| A["Anki decks (.apkg)"]
  A -->|review on phone| T["traces/<br/>review history"]
  T -->|brief, feed, grow| V
  V -->|export| W["Atlas web app"]
```

1. **Declare** a subject as a skeleton: topics, study order, `requires` edges.
2. **Fill** its leaves with cards, long-form readings and practice drills, written by hand, digested from a book or
   web corpus, or distilled from a real codebase. LLM steps are always *prompt out, JSON in, validate, then write*.
3. **Check and build**: `trellis validate` runs the structural checks; `trellis build` compiles Anki packages whose
   deck tree and card order follow the map.
4. **Learn and close the loop**: `trellis pull` brings review history back; `brief`, `feed` and `grow` find the weak
   leaves and generate the next cards for them, waiting for a verdict before acting again.

## Quickstart

```bash
uv sync                                   # or: pip install -e .[dev]
uv run trellis --all validate             # structural checks over every subject
uv run trellis --domain kafka build       # -> dist/kafka.apkg, import into Anki
uv run trellis --domain kafka stats       # coverage per branch
uv run --with pytest python -m pytest -q  # the package's test suite
```

Optional extras: `[clip]` (article extraction for web corpora), `[ingest]` (PDF corpora).

## Repository layout

| Path | What it is |
|---|---|
| `trellis/` | The CLI package: skeleton model, validation, build, ingest pipeline, study loop, export |
| `tests/` | Pytest suite for the package |
| `skeleton/` | One mind map per subject: the only source of truth for what exists |
| `vault/` | The Obsidian vault: cards, readings and drills attached to skeleton nodes |
| `corpora/`, `sources/`, `pipeline/` | Ingest: a corpus declaration, its archived sections, and resumable run state |
| `atlas/` | The Atlas: a static web app (TypeScript, Playwright-tested) built from `trellis export` |
| `scripts/` | Repository-wide checkers (style, diagrams, links) and study-planning helpers |
| `docs/` | How-to guides, reference, architecture and the decision records (ADRs) |
| `research/`, `proposals/` | How the content was made: source surveys, briefs for card-writing agents, build ledgers |
| `AGENTS.md`, `CONTEXT.md` | Operating manual for the coding agents that maintain the repository, and its vocabulary |

The study content is mostly Chinese with English technical terms (the author studies in Chinese); code,
documentation and commits are English. Private material (anything tied to an employer) is never committed:
it lives in gitignored folders, and a pre-commit guard refuses to stage it.

## Built with agents, kept honest by gates

Most of the content is written by orchestrated coding agents, and the repository is designed so that is safe:
every batch is written by one agent and checked by an independent one against the sources, and nothing lands unless
the machine-checkable gates pass (skeleton validation, card-id ledger, term order, phone-width diagrams, Mermaid
rendering, link checks). The rules agents follow are in [AGENTS.md](AGENTS.md); why the system is shaped this way is
in the [ADRs](docs/adr/).

## Stack

Python 3.10+ (PyYAML, genanki, Markdown, markdown-it-py), uv, pytest, GitHub Actions; Obsidian as the reader,
Anki/AnkiConnect as the spaced-repetition engine; TypeScript and Playwright for the Atlas.

## Credits

Topic coverage informed by [system-design-primer](https://github.com/donnemartin/system-design-primer) (CC BY 4.0)
and *Designing Data-Intensive Applications*. Anki packaging via [genanki](https://github.com/kerrickstaley/genanki).
