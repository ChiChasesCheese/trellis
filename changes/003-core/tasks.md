# 003: tasks

- [ ] T1 Record the help text and a built deck; tests red for CO-2, CO-3, CO-5. (CO-1 help text in `tests/fixtures/cli-help.txt`, CO-2 test, CO-4 notes of the fixture skeleton in `tests/fixtures/build/golden-notes.json`, CO-3 size test: done; CO-5 not yet.) Check: `pytest -k "CO_"`
- [x] T2 `trellis/cli/`. Check: `pytest -k "CO_1 or CO_2"`
- [x] T3 `trellis/render/`, the CSS file. Check: `pytest -k CO_4`, all decks compared
- [ ] T4 `trellis/frontmatter.py`. Check: `pytest -k CO_5`
- [ ] T5 Independent review
