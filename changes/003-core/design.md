# 003: design

```
trellis/cli/
  __init__.py   main(argv): collect the parsers, run the handler
  common.py     fail, load a project, choose domains, the Anki client (the seam tests replace)
  command.py    Command, collect (refuses a name or a place in --help used twice), add_command, run
  content.py    validate, sync, clip, stats, path, scaffold, steps, kit
  decks.py      build, import, anki-push, anki-align
  corpora.py    ingest, seed, triage, accept, digest
  loop.py       pull, brief, feed, adopt, grow, serve
  atlas.py      export, snapshot, atlas-serve
  history.py    ids, retire, move
trellis/render/   Markdown of a card -> the HTML Anki shows
  __init__.py   card_html(...): the steps in order
  markdown.py   list and indent repairs, inline text
  outline.py    long answers as folding sections
  code.py       width, trailing comments, long blocks
  diagrams.py   mermaid and svg
  examples.py   worked examples and related problems, folded
  links.py      wikilinks, deep dives, related cards, sources
  media.py      images and audio the cards embed
  note_types.py the note types, their fields and badges
  card.css
trellis/build.py  skeleton + cards -> .apkg (takes what it needs from render/examples, links and note_types, and card_html from render)
trellis/frontmatter.py   split(text, path) -> (meta, body); join(meta, body)
```

- Each command module has `register(add)`: it calls `add("name", handler, help=…, order=N)` and declares the options right above or below
  the handler. `command.py` runs them; `common.py` holds what every command shares. `order` is the place in `trellis --help`, which
  `tests/fixtures/cli-help.txt` pins: adding a command means choosing a free number and recording that fixture again (`collect` refuses
  a number or a name used twice).
- Names used from outside lose their underscore: `card_html`, `qa_model`, `cloze_model`, `stable_id`, `split`.
- Handlers import heavy modules late, as now, so `trellis --help` stays quick (a test holds that `--help` does not load `trellis.anki`;
  `--anki-url` has no default in the parser: `common.anki_call` reads `trellis.anki.DEFAULT_URL` when Anki is reached).
- Front matter: the readers differ in small ways (a missing block, `---` at the end of the file, CRLF). `split` accepts what all of them
  accepted; a test holds each of those cases.
