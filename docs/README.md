# Docs

Contributor and agent documentation, in four kinds (Diataxis). Study material for Chi is in `vault/`, not here. Product
overview: [../README.md](../README.md); the full user guide: [guide.md](guide.md). Agent rules and repository map: [../AGENTS.md](../AGENTS.md). Vocabulary:
[../CONTEXT.md](../CONTEXT.md).

## How-to (a task to get done)

- [Add a company kit](how-to/add-a-company-kit.md)
- [Build and push Anki decks](how-to/build-and-push-anki-decks.md)
- [Obsidian and sync setup](how-to/obsidian-sync.md)

## Reference (facts to look up)

- [Checks](reference/checks.md): every checker script, how to run it, exit codes
- [CLI](reference/cli.md): `trellis` commands and options
- [Translating cards](translation-spec.md)
- [Runs](runs/README.md): what was measured for each change, the failed runs too
- [Changes](../changes/README.md): specs with numbered requirements, tasks, and what is open
- [Writing rules for learning pages](../proposals/WRITING_RULES.md)

## Explanation (why it is built this way)

- [Architecture](explanation/architecture.md): skeleton to cards to Anki, vault vs research, sync
- [The Atlas and its four seams](explanation/atlas.md): what can change without a rebuild, and the one command for each change
- [Coding-craft framework](explanation/coding-craft-framework.md): what the low-level-design domain covers beyond OOD, and the evidence for its shape

## Decisions (ADRs)

| # | Decision |
|---|---|
| [0001](adr/0001-obsidian-as-the-reader.md) | Obsidian is the reading surface; Anki links into it |
| [0002](adr/0002-skeletons-are-authored-from-the-field.md) | Skeletons are authored from the field |
| [0003](adr/0003-a-codebase-enters-as-cases-and-subject-material.md) | A codebase enters as cases and subject material |
| [0004](adr/0004-traces-are-pulled-into-a-file-the-repo-owns.md) | Traces are pulled into a file the repo owns |
| [0005](adr/0005-a-leaf-is-sealed-until-its-prerequisites-hold.md) | A leaf is sealed until its prerequisites hold |
| [0006](adr/0006-a-corpus-enters-as-readings-and-may-seed-a-skeleton.md) | A corpus enters as readings and may seed a skeleton |
| [0007](adr/0007-adopted-notes-stay-with-their-owner-and-the-workbench-is-local.md) | Adopted notes stay with their owner; the Workbench is local |
| [0008](adr/0008-the-vault-is-organised-by-purpose-and-a-skeleton-places-its-domain.md) | The vault is organised by purpose; a skeleton places its domain |
| [0009](adr/0009-the-loop-waits-for-a-verdict-before-it-acts-again.md) | The loop waits for a verdict before it acts again |
| [0010](adr/0010-the-vault-decides-the-order-and-the-mix-anki-deals.md) | The vault decides the order and the mix Anki deals |
| [0011](adr/0011-learning-area-and-research-area.md) | Learning area and research area |
| [0012](adr/0012-naming-and-layout-for-new-content.md) | Naming and layout for new content |
| [0013](adr/0013-a-branchs-own-cards-are-its-overview.md) | A branch's own cards are its overview |
| [0014](adr/0014-the-atlas-reads-a-snapshot-and-traces-stay-local.md) | The Atlas reads a Snapshot; Traces stay local |
| [0015](adr/0015-the-atlas-is-a-static-app-over-a-versioned-contract.md) | The Atlas is a static app over a versioned contract |
| [0016](adr/0016-a-cards-history-outlives-any-restructure.md) | A card's history outlives any restructure |
| [0017](adr/0017-a-snapshot-names-the-cards-studied.md) | A Snapshot names the cards studied |
| [0018](adr/0018-progress-travels-on-its-own-branch.md) | Progress travels on its own branch, four times a day |
| [0019](adr/0019-the-page-is-assembled-from-parts-that-only-know-a-contract.md) | The page is assembled from parts that only know a contract |
| [0020](adr/0020-marks-made-on-the-page-become-reviews-in-anki.md) | Marks made on the page become reviews in Anki |
| [0021](adr/0021-the-english-is-written-ahead-and-shipped-with-the-data.md) | The English is written ahead and shipped with the data |
| [0022](adr/0022-commands-call-the-planner-the-planner-calls-the-library.md) | Commands call the planner, the planner calls the library |
| [0023](adr/0023-the-planner-decides-before-it-writes.md) | The planner decides before it writes |
| [0024](adr/0024-changes-start-from-a-spec-and-end-in-a-run.md) | Changes start from a spec and end in a run |

- [The study system (Trellis 1.0)](explanation/study-system.md): one source per thing, daily decks, sprint decks, scheduled tasks, Anki full-sync rules, privacy.
