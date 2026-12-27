# 0022 — Any language: one folder each, structure apart from words

Status: proposed (2026-12-27, asked for by Chi). Extends 0021.

## Context

The whole Atlas is being translated into English. Chi wants others to be able to use it, and to turn it into their own
language, alone, without knowing the code or reading Chinese.

## Decision

Four things are kept apart.

| | where | who changes it |
|---|---|---|
| **Structure**: ids, tree, order, types, code, drawings | the original (`skeleton/`, `vault/`) | the author, once for all languages |
| **Words**, one line per text | `translations/<lang>/<domain>.jsonl` | that language's translators |
| **Terms**, original and agreed translation | `translations/<lang>/terms.tsv` | the same |
| **How to write that language** | `translations/<lang>/GUIDE.md`, `language.json` | the same |

- **A language is a folder.** It exists when `language.json` does. Nothing else in the repository names it: `trellis export`
  writes one overlay for each, `<lang>/`, and `site.json` lists them. Tags are BCP 47 (`es`, `pt-BR`, `zh-Hant`).
- **Ids join the languages.** `{"id", "h", "t"|"s"|"q"|"a"}`: the id is permanent (ADR 0016), `h` is the hash of the text it
  was made from. Two languages of a card are two lines with one id, so any pair can be put side by side
  (`scripts/translate.py pairs`).
- **A translation can be made from a translation.** `"from": "en"` on a line says so, and `h` is then the hash of the
  English. Few people who would write Spanish read Chinese. When the Chinese changes, the English goes out of date, and with
  it everything made from it, until each is redone.
- **Translators never see code or coordinates.** A piece shows ⟦n⟧ for each code block and drawing, with only the words in it;
  the tool puts them back into the original's. It cannot be broken by a translator, and a fifth less has to be written.
- **Partial is fine.** A text without a translation is shown in the original and says so.

## Considered

- **All languages in one file per card** (`{"zh": …, "en": …}`): every language edits the same lines, so contributors collide,
  and a reader of one language downloads all.
- **Translated copies of the Markdown files**: natural to edit, but structure, ids and code are copied too and drift apart.
- **gettext or XLIFF, sentence by sentence**: many tools read them, but a sentence out of its card is translated badly, and
  the sentences of two languages do not match one to one. A converter can be written from the lines when somebody needs it.

## Consequences

- The page switches between Chinese and English. With a third language its switch becomes a list, and its own labels
  (`strings.ts` and the `{zh, en}` pairs) need that language or fall back to English.
- Who may reuse the content, and under what licence, is not settled here; the repository has none, so nobody may yet.
