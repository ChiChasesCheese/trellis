# evidence

### EV-1 Every requirement has a test
- **WHEN** a requirement id in a started change has no test, or a test names an id that does not exist
- **THEN** `scripts/check_spec_ids.py` fails and names it

### EV-2 Every run is on the page
- **WHEN** a folder in `docs/runs/` is not linked from its README, or a linked one is missing
- **THEN** a test fails

### EV-3 The quickstart works
- **WHEN** the README's quickstart commands are run on a fresh clone
- **THEN** each ends with exit code 0
