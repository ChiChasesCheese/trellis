# 005 A stranger can check the claims: proposal

## Now

The README explains the idea well, but nobody can tell from it how big the system is, how it is tested, or how it was built with
agents and kept correct. There is no log of what was measured.

## After

- README: what it is, a picture, how to run it in two minutes on a synthetic subject, how it is tested, and links to the evidence.
- `docs/runs/`: every measurement of this refactor, with the command, the numbers and what was not run.
- CI runs the spec-id check and the architecture tests.

## Not in this change

A licence (the author's decision, because of the study content). Merging, deploying, renaming the package.
