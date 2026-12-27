# Trellis

[![ci](https://github.com/ChiChasesCheese/trellis/actions/workflows/ci.yml/badge.svg)](https://github.com/ChiChasesCheese/trellis/actions/workflows/ci.yml)
[![atlas](https://github.com/ChiChasesCheese/trellis/actions/workflows/atlas.yml/badge.svg)](https://github.com/ChiChasesCheese/trellis/actions/workflows/atlas.yml)

**A study system that treats knowledge like a codebase.** A YAML mind map per subject says what exists and what must be known first. The
notes are plain Markdown. A Python command line checks them like a compiler and builds flashcard decks for
[Anki](https://apps.ankiweb.net/). What you remember flows back and decides what to study, or write, next.

**[The author's own map](https://chichasescheese.github.io/trellis/)** is public: every subject, and how much of it has been studied, updated four times a day.

## Try it

You need [uv](https://docs.astral.sh/uv/). Nothing leaves your machine, and Anki is only needed to open the deck.

## Quickstart

```bash
git clone --depth 1 https://github.com/ChiChasesCheese/trellis && cd trellis
uv run trellis --root examples/http-caching --all validate                # five topics, seven cards: 0 errors
uv run trellis --root examples/http-caching --domain http-caching stats   # what is covered
uv run trellis --root examples/http-caching --domain http-caching build -o /tmp/http-caching.apkg
```

Now put one card on a topic that does not exist, and let a topic need something that is only taught later:

```text
error: …/cards/http-revalidation-304.md: node 'reuse.etags' not in skeleton
error: …/skeleton/http-caching.yaml:
  node 'basics.permission' is ordered before its prerequisite 'reuse.variants' — move it later in the tree
```

## Why

Flashcard tools keep a flat bag of cards. After a few thousand the bag rots: duplicates, cards that assume something you have not
learned, topics nobody covered, and no way to tell which gap matters. Here the mind map (the *skeleton*) is the source of
truth, and everything else is checked against it.

- A card on a missing topic, a duplicate id, a prerequisite taught too late: **a build error**, not silent rot.
- Decks and their order are **derived** from the map, so new cards arrive after what they build on.
- **Model output is fenced in.** A prompt is generated per topic; the answer is JSON, validated against the map before a file is written.
- **Moving things never loses history.** Every card id is in a ledger, and a test refuses a commit that drops one.

## How it works

```mermaid
flowchart LR
  S["skeleton/*.yaml<br/>what exists, what comes first"] --> V["vault/<br/>cards, readings, drills"]
  C["books, web pages, real code"] -->|ingest, digest| V
  V -->|validate, build| A["Anki decks"]
  A -->|reviews on the phone| T["traces/"]
  T -->|what is weak, what is ready| V
  V -->|export| W["Atlas, a web app"]
```

1. **Declare** a subject: topics, order, `requires`.
2. **Fill** it: cards, long reads and drills, written by hand, digested from a book, or taken from a real codebase.
3. **Check and build**: `trellis validate`, `trellis build`.
4. **Close the loop**: `trellis pull` brings the review history back; `brief`, `feed` and `grow` find the weak topics and ask for the next cards.

The [user guide](docs/guide.md) has the whole tour.

## The code

Three layers and one direction, held by [a test that reads the imports](tests/test_architecture.py) ([why](docs/adr/0022-commands-call-the-planner-the-planner-calls-the-library.md)):

| | What | |
|---|---|---|
| `scripts/` | commands and one-off tools | may import both |
| `planner/` | the author's own daily planner: which decks, how many cards a day | may import the library |
| `trellis/` | the library and the `trellis` command | imports neither |
| `atlas/app/` | the web app, TypeScript | reads only [exported JSON with a schema](docs/adr/0015-the-atlas-is-a-static-app-over-a-versioned-contract.md) |

Three things worth a look:

- **[Replay](scripts/replay.py).** The planner moves thousands of real cards, so it cannot be tried out on them. A command runs on a recording of the
  collection instead, and everything it would change is written down and not done. That is how a refactor is shown to change nothing.
- **[Decide, then write](docs/adr/0023-the-planner-decides-before-it-writes.md).** Today's plan is a value; only one small layer turns it into calls to Anki.
- **[History outlives any restructure](docs/adr/0016-a-cards-history-outlives-any-restructure.md).** Moving a card keeps its id, and a lost id is noticed the same day.

## How it is tested

Every number here comes from a command that was run; [all runs are on record](docs/runs/README.md), the failed ones too.

## Built with coding agents, and checked

Agents write most of the code and the cards. What keeps that honest:

- A change starts from [a spec with numbered requirements](changes/README.md). Each requirement has a test named after it, and CI fails when one is missing.
- The rule is a failing test first; where it was not kept, the change's task list says so. A session that did not write the code reviews it, and breaks it on purpose to see
  whether a test notices. (The first time, [28 of 29 breakages went unnoticed](docs/runs/README.md#5-the-planner-and-the-core-together); that is why the step exists.)
- Cards are written by one agent and checked by another against the sources, then pass machine checks: links, order of terms, diagrams that fit a phone.
- Private material cannot be committed: a hook refuses it.

The agents' rules are in [AGENTS.md](AGENTS.md), and the reasons behind the design in the [decision records](docs/adr/).

## What is in the repository

`skeleton/` and `vault/` hold the author's own subjects, mostly in Chinese with English technical terms. `corpora/`, `codebases/`, `sources/` and
`pipeline/` belong to the ways content comes in; `research/` and `proposals/` show how it was made. `docs/` is for contributors, and starts at
[docs/README.md](docs/README.md).

**Stack:** Python 3.10+ (PyYAML, genanki, Markdown, markdown-it-py, nh3), uv, pytest, ruff · TypeScript, Preact, Vite, Vitest, Playwright, axe · GitHub Actions · Obsidian, Anki.

## Credits

Topic coverage informed by [system-design-primer](https://github.com/donnemartin/system-design-primer) (CC BY 4.0) and *Designing Data-Intensive
Applications*. Packages are made with [genanki](https://github.com/kerrickstaley/genanki).
