# 003: design

```
trellis/cli/
  __init__.py   main(argv): collect the parsers, run the handler
  common.py     fail, load a project, choose domains, the Anki client (the seam tests replace)
  content.py    validate, sync, stats, path, scaffold, steps
  decks.py      build, import, anki-push, anki-align
  corpora.py    clip, ingest, seed, triage, accept, digest
  loop.py       pull, brief, feed, adopt, grow, serve
  atlas.py      export, snapshot
  history.py    ids, retire, move
trellis/render/   Markdown of a card -> the HTML Anki shows
  __init__.py   card_html(...) and what other modules may use
  markdown.py   list and indent repairs, inline text
  outline.py    long answers as folding sections
  code.py       width, trailing comments, long blocks
  diagrams.py   mermaid and svg
  examples.py   worked examples and related problems, folded
  links.py      wikilinks, deep dives, related cards, sources
  note_types.py the note types, their fields and badges
  card.css
trellis/build.py  skeleton + cards -> .apkg
trellis/frontmatter.py   split(text, path) -> (meta, body); join(meta, body)
```

- Each command module has `register(add)`: it calls `add("name", handler, help=…)` and declares the options right above or below the
  handler. `common.command(sub, …)` holds what every command shares.
- Names used from outside lose their underscore: `card_html`, `qa_model`, `cloze_model`, `stable_id`, `split`.
- Handlers import heavy modules late, as now, so `trellis --help` stays quick.
- Front matter: the readers differ in small ways (a missing block, `---` at the end of the file, CRLF). `split` accepts what all of them
  accepted; a test holds each of those cases.
