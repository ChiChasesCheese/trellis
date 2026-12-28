# Translations

The original is Chinese. Every other language is a folder here; the page and the export pick it up by itself. Why it is
built like this: [ADR 0022](../docs/adr/0022-any-language-one-folder-each.md).

## Add a language

You need not read Chinese: work from the English.

1. Make the folder. The name is the language's BCP 47 tag.

       translations/es/language.json     {"name": "Español", "guide": "GUIDE.md"}
       translations/es/terms.tsv         original ⇥ translation ⇥ note      (first line is the header)
       translations/es/GUIDE.md          how to write it; start from en/GUIDE.md

2. Export the content once, then cut a subject into pieces of about 14,000 characters:

       uv run trellis export --out atlas/app/public/atlas-data
       uv run python scripts/translate.py cut kafka --lang es --from en -o work/

3. For each `work/kafka-001.src.md` write `work/kafka-001.es.md` with the same marks. `en/GUIDE.md` explains them.
4. Check, then import what passes:

       uv run python scripts/translate.py check  work/kafka-*.es.md
       uv run python scripts/translate.py import work/kafka-*.es.md

   The check can be wrong (a card that quotes the original language on purpose): read the text, then `import --accept <id>`.

5. Drawings: `uv run --with playwright python scripts/fit_drawings.py --lang es kafka` measures the labels in Chrome and makes
   the long ones smaller. It lists those that need shorter words.
6. `uv run python scripts/translate.py status --lang es` says what is left and what has gone out of date.

A subject can be half done: what has no translation is shown in the original.

## One line

    {"id": "kafka-core-pubsub", "h": "3f1c…", "from": "en", "q": "…", "a": "…"}

| field | meaning |
|---|---|
| `id` | `#` the subject, `@<node>` a topic, otherwise a card. Permanent, the same in every language |
| `h` | hash of the text this was made from. No longer the same: the line is out of date and not shown |
| `from` | the language it was made from; absent when that is the original |
| `t` `s` | title and summary, of a subject or topic |
| `q` `a` | the two sides of a card, Markdown |

Two languages side by side, one line per text: `uv run python scripts/translate.py pairs en -o out/`.
Something wrong in the original goes into [SOURCE_ISSUES.md](SOURCE_ISSUES.md): it is mended there first.
