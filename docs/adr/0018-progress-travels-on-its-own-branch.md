# Progress travels on its own branch, four times a day

The Snapshot used to be a commit on `main` made by the morning planner. When the planner stopped running, the public page
stood still for four weeks and nothing said so. Chi wants the page to follow his progress by itself (2026-12-27).

A LaunchAgent on the Mac where Anki runs now calls `scripts/atlas_daily.py` at 07:10, 12:10, 18:10 and 23:10. It works
from its own clone, adds the day's Snapshot to the data branch `atlas-progress`, and that push rebuilds the site from
`main` plus the branch's `snapshots/`. `main` keeps the Snapshots it already had; new ones live on the branch, so four
commits a day do not bury the history of the code or start the full CI.

The hours are fixed and few on purpose. ADR 0014 keeps public data at the grain of a day because finer times tell anyone
when Chi studies and sleeps. A push after every review would undo that; four fixed times say only "some time in the last
few hours".

## Considered options

- **A commit on `main` per update.** No new branch, but over a hundred data commits a month, each running the whole CI.
- **A push after every review.** The freshest, and a public log of study hours.
- **The browser reads a live file.** Weak, ready and sealed are computed by the export (ADR 0015), so the app would show new
  counts beside old judgements.
