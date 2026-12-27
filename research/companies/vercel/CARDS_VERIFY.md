# Task: verify one unit's new cards (independent reviewer, report only)

A writer agent wrote cards for one unit of the Vercel Agent prep (`CARDS_TASK.md`, work list `cards/<unit>.md`). You
did not write them. Your job is to find what is wrong or missing before Chi studies them. Repo
`/Users/chiserver/sessions/trellis`. Read `CARDS_TASK.md` ("The bar", "Where and how") first: that is the standard.

The cards to review: every card file under your unit's nodes that is new since commit `a4dcf9987`
(`git diff --name-only --diff-filter=A a4dcf9987 -- vault/` plus untracked files: `git status --porcelain vault/`).

## Check every card, and every point

1. **Coverage.** For each "write these" point in `cards/<unit>.md`, name the card that teaches it with its mechanism.
   A point that is only named, or taught wrongly, is a finding.
2. **Facts.** Re-derive every number with `python3 -c` (sizes, rates, estimates). Check every claim about a product,
   library or protocol against its primary source: Vercel claims against `catalog/raw/company.md` and the page it cites
   (`curl -s <url>.md`), library and protocol claims against the official docs. A claim you cannot confirm is a finding
   ("unverified"), not a pass.
3. **Self-contained and ordered.** A backend engineer with no ML background, reading in skeleton order, must be able to
   follow it: every term defined on first use or taught by a required node; no "上面", "见另一张卡".
4. **Depth and filler.** Flag a line that repeats the card, a section kept for its name, a vague sentence that names a
   thing without saying how it works, and a spoken-answer card that would not survive the obvious follow-up.
5. **Rules.** General-domain cards carry no company talk; Vercel cards end with an 出处 fold naming the page and the date read; code is Python (except
   `vercel:stack.reading-typescript`); mermaid renders (`trellis.render.diagrams.mermaid_svg`); `plain_style.py` and
   `phone_diagrams.py` pass; `scripts/term_order.py <domain>` reports 0 where the domain has a terms.yaml; ≥ 30% of the unit's cards have a diagram.
6. **Correctness of code.** Run every Python snippet that is meant to run (in a scratch file under your job's tmp dir).

## Output

`research/companies/vercel/review/<unit>.md`: a coverage table (point → card id or "missing"), then findings, one per
line: `card id | severity (wrong / missing / unverified / weak / style) | what is wrong | what it should say, with the
source`. End with the 5 cards Chi should read first because they are the strongest, and the 5 weakest.

Never write the Workflow SDK class name that is "Retryable" immediately followed by "Error" (the repo's private-term
guard blocks it); call it "the retry-after error class".

Rules: write only that file; do not edit cards (the writer fixes them); no git, no Anki, no subagents; at most 30 web
searches. Reply with the counts per severity and the path.
