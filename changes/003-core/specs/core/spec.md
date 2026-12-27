# core

### CO-1 The same command line
- **WHEN** `trellis <command> --help` is run for every command
- **THEN** the text is the one recorded before the split (`tests/fixtures/cli-help.txt`)

### CO-2 A command lives in one place
- **WHEN** a command is added
- **THEN** one module of `trellis/cli/` changes: its options and its handler sit together, and no other file lists commands

### CO-3 No giant modules
- **WHEN** a Python module of `trellis/`, `planner/` or `scripts/` is over 500 lines
- **THEN** the test fails, unless it is on the short list of known ones, which may only shrink

### CO-4 The same cards
- **WHEN** a deck is built before and after
- **THEN** every note has the same id, fields, tags, deck and position

### CO-5 Front matter is read in one place
- **WHEN** a file with front matter is read
- **THEN** `trellis/frontmatter.py` splits it; a broken block names the file
