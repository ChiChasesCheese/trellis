# 003: tasks

- [x] T1 Record the help text and a built deck; tests for CO-1 to CO-5. (CO-1 help text in `tests/fixtures/cli-help.txt`, CO-2 test, CO-4 notes of the fixture skeleton in `tests/fixtures/build/golden-notes.json`, CO-3 size test in `tests/test_architecture.py`, CO-5 in `tests/test_frontmatter.py` and `tests/test_frontmatter_readers.py`.) Check: `pytest -k "CO_"`
- [x] T2 `trellis/cli/`. Check: `pytest -k "CO_1 or CO_2"`
- [x] T3 `trellis/render/`, the CSS file. Check: `pytest -k CO_4`, all decks compared
- [x] T4 `trellis/frontmatter.py`, one batching helper in `trellis/anki.py`, dead names deleted. Check: `pytest -k CO_5`
- [ ] T5 Independent review
