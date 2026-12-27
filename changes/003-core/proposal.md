# 003 The command line and the card renderer: proposal

## Now

`trellis/cli.py` (1,307 lines) holds 28 command handlers and one 272-line `main` that declares every option; it imports 34 modules.
`trellis/build.py` (1,042 lines) turns Markdown into card HTML, draws diagrams, holds the CSS and the note types, and writes the package.
Other code imports its private functions.

## After

- `trellis/cli/`: one module per area (content, decks, corpus, loop, atlas). Each declares its own options next to its handlers;
  the entry point only collects them.
- `trellis/render/`: Markdown → card HTML, one module per step; the CSS is a `.css` file. `trellis/build.py` writes the package.
- One reader for front matter instead of about 24.

## Decisions

- **Same commands, same help, same cards.** Checked against the recorded help text, and against every note of every deck.
- **No re-export layer.** Callers are changed to the new names; a shim would keep the old shape alive.
