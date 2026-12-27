# 0020 — Marks made on the page become reviews in Anki

Status: accepted (2026-12-26, asked for by Chi). Extends 0014 and 0018, where progress only travelled from Anki to the page.

## Context

The page asks "did you recall it?" and kept the answer in the browser. Chi wants what is studied there to count in Anki.
The public site is static, on another origin, and is also opened on a phone; Anki runs on a Mac.

## Decision

- **Anki stays the only scheduler.** A mark is handed over as an answer (missed = Again, partly = Hard, recalled = Good)
  through AnkiConnect's `answerCards`, which uses Anki's own scheduler. We never write a due date or an interval.
- **Only marks travel.** A card that was only read is not sent.
- **Anki's own reviews win.** A card answered in Anki today, or after the mark, is left alone; so are suspended and buried
  cards. One card gets at most one answer a day from here.
- **A small local server is the only door** (`trellis atlas-serve`, `trellis/atlas_serve.py`): it serves the built site and
  three POST routes on 127.0.0.1. It checks Host, Origin and content type and sends no CORS header, so no other page can
  write. AnkiConnect's own allow-list is not widened: that would let a page do everything AnkiConnect can.
- **Sync, look, press, write, sync.** The phone's reviews are fetched first; the reader sees the counts (and may leave out
  cards Anki has never shown) before anything is written. Every write is appended to `~/.local/state/trellis/atlas-marks.jsonl`.
- **From another device the marks travel in a link** (`#/sync/…`) that is opened on the Mac. They sit behind the `#`, so no
  server sees them.

## Consequences

- A review gets the time it was handed over, not the time of the mark: hand over the same day.
- `answerCards` fails a whole batch for one suspended card, so cards are answered one at a time.
- The public page shows the new state after the next progress run (0018), not at once.
- There is no undo from the page; in Anki, Undo works while it is open.
