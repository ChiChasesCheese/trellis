# 0021 — The English is written ahead and shipped with the data

Status: accepted (2026-12-27, asked for by Chi). Extends 0014.

## Context

The content is Chinese (about 5.1 million characters, 19,560 texts). An English reader should get the whole page in English
with one press, or with none. The interface already had both languages.

## Considered

- **The browser's own translator** (`Translator` in Chrome and Edge). Tried on real cards: free and fast, but desktop
  Chromium only, and wrong where it matters: "language is only 7% of communication" became "only 7% of languages are in
  communication", `read_committed` changed case, sentences were cut off, 幂等生产者 became "Imperfect Producer". Putting our
  terms in beforehand made it worse.
- **Google's page proxy** (still behind the old page's button): the same kind of quality, on someone else's address.

## Decision

- Translations are written ahead (by agents on `research/atlas-en/TRANSLATOR.md`, checked by `scripts/atlas_english.py`) and
  kept in `translations/en/<domain>.jsonl`, **outside the vault**: Chi studies in Chinese.
- **Each line carries the hash of its Chinese.** Change the Chinese and its English is no longer shown until it is redone.
- `trellis export` writes them as an overlay, `en/`; `atlas/app/src/english.ts` lays it over the loader. No part of the page
  knows about it. The private scan covers the English too.
- A card without English is shown in Chinese and says so. Nothing is machine-translated silently.
- **Which language:** `?lang=` in the link when there is one, else what the reader chose here, else the browser's. A browser
  that lists any Chinese gets the original.

## Consequences

- New or changed cards need a translation run: `scripts/atlas_english.py status` says how many.
- Switching remakes the page in the other language; the place is in the address and stays.
- A Chinese reader without Chinese in the browser's list sees English, and presses 中文 once.
