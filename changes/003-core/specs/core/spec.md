# core

### CO-1 The same command line
- **WHEN** `trellis <command> --help` is run for every command
- **THEN** the text is the one recorded before the split (`tests/fixtures/cli-help.txt`)

### CO-2 A command lives in one place
- **WHEN** a command is added
- **THEN** one module of `trellis/cli/` changes: its options and its handler sit together, and no other file lists commands
- The module gives its command a number, its place in `trellis --help`; the help text is pinned by `tests/fixtures/cli-help.txt`, which is
  recorded again when a command is added or its help changes. Two commands with one name or one number fail at start.

### CO-3 No giant modules
- **WHEN** a Python module of `trellis/`, `planner/` or `scripts/` is over 500 lines
- **THEN** the test fails, unless it is on the short list of known ones, which may only shrink

### CO-4 The same cards
- **WHEN** a deck is built before and after
- **THEN** every note has the same id, fields, tags, deck and position, and every note type the same id, field names, templates and
  style sheet (`tests/fixtures/build/golden-package.json`, recorded from the code before the split)

### CO-5 Front matter is read in one place
- **WHEN** a file with front matter is read
- **THEN** `trellis/frontmatter.py` splits it; a broken block names the file. Edges that changed on purpose: broken YAML in a card is
  `error: <file>: frontmatter is not valid YAML` (it was a traceback); a closing `---` that ends the file is accepted; an empty block is
  `{}`; a reading or section file whose block never closes is `unterminated frontmatter` (it was read as having no block); `trellis move` does not stop for such a file unless the pattern selects it, and then it is an error

### CO-6 No function does everything
- **WHEN** a function of `trellis/`, `planner/` or `scripts/` is over 80 lines
- **THEN** the test fails, unless it is on the short list of known ones, which may only shrink
