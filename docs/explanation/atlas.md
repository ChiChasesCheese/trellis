# The Atlas and its four seams

The Atlas is built so that the usual changes to the deck do not need a rebuild of anything. It has four seams, and each
change below crosses exactly one of them. The ADRs give the reasons (0004 Traces, 0014 Snapshot, 0015 contract, 0016
history); this page says where to push.

## The four seams

1. **Vault files and the ledger.** Cards, readings, drills and skeletons are plain files under `vault/` and `skeleton/`.
   `cards.lock` records every card id ever built (the Card ledger). Only git-tracked files count, so a machine with extra
   local files produces the same result as CI. `trellis ids --check` keeps the history honest.
2. **Anki, through `trellis` only.** Notes are found by their `id::` tag, never by deck, so a deck can be rearranged
   freely. Nothing outside `trellis/anki.py` deletes a note (`delete_notes` refuses reviewed ones, and a test greps for
   any other `deleteNotes`). Archiving, re-tagging and re-decking go through `trellis retire` and `trellis move`.
3. **The contract.** `trellis export` turns tracked files and `snapshots/` into versioned JSON in `atlas-data/`; the
   schemas in `trellis/atlas_schema/` are the source. Changes are additive, so an older app still reads a newer export.
4. **The app.** `atlas/` reads only the contract (default `./atlas-data/`, or `?data=`). It never imports Python and
   never reads the vault; everything that is a judgement (weak, ready, sealed, what next) arrives computed.

```
vault + skeletons + cards.lock --export--> atlas-data/ --> atlas/
Anki --snapshot--> snapshots/<date>.json -----^   (branch atlas-progress, four times a day, ADR 0018)
```

## Small changes and what each one touches

| Change | Do | Seam |
|---|---|---|
| Add a domain | write `skeleton/<d>.yaml`, add one line to `atlas.yaml` `domains:` | vault files |
| Move cards to another leaf or domain | `trellis move <id\|glob> --to <domain>[:<node>] [--anki]` (ids stay; `--kind reading\|drill` for those) | vault files, Anki |
| Retire cards | `trellis retire <id\|glob> --reason "..."` (notes archived, file to `research/retired/`, ledger says `retired`) | vault files, Anki |
| Replace a card | write the new card with `replaces: [old-id]`; its reviews count for the new one; `trellis ids --update` marks the old id replaced | vault files |
| Add a contract field | add it to the schema and the exporter as an optional field; bump nothing | contract |
| Add a view | one component in `atlas/`, reading data the contract already ships | app |

Run `trellis ids --update` after cards are added or moved and commit `cards.lock` with them; `trellis ids --check` runs
in CI and in `just test`; with `--against REF` it also proves no ledger line was deleted since that commit (the ledger
guards the vault, this guards the ledger). `trellis retire` can be re-run after a crash, and `trellis move --anki`
re-decks a card only when it still sits in the deck its old node gave it; cards a daily script dealt elsewhere are
only re-tagged, and `anki-align` leaves them there (numbered top-level decks belong to the planners). `move --anki` can be re-run with the same arguments after a crash.

## What not to do

- Do not delete a card file to retire it: the ledger reports it as lost.
- Do not delete notes in Anki, by hand or by script: archive them (`trellis retire`, `scripts/anki_archive.py`).
- Do not rename a card id; a new id is a new card (use `replaces:` when the new card takes over).
- Do not make the app read anything but the contract.
