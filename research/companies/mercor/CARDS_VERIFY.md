# Task: verify one unit part's new cards and fix them (independent reviewer)

A writer wrote cards for one part of a unit to `research/companies/mercor/CARDS_TASK.md` (read it in full first: it is
the standard). You did not write them. Find what is wrong or missing before Chi studies them, and fix it. Repo
`/Users/chiserver/sessions/trellis`.

Your prompt names the unit file, the leaves of the part and the card ids the writer reported. Also list what is on
disk (`git status --porcelain vault/` for public cards; for private cards, files in `vault/private/job-search/cards`
newer than the unit file) so that no card escapes review.

## Check every card, and every point

1. **Coverage.** For each "Write these" point of the part's leaves, name the card that teaches it with its mechanism.
   A point only named, or taught wrongly, or missing: write or rewrite the card.
2. **Facts.** Re-derive every number with `python3 -c`. Check every claim against the file the writer's claims log
   names (open it): research files for industry and company facts; for private cards `~/Code/JobApply/cv.md`,
   `~/Code/JobApply/article-digest.md`, the stories and `resume.tex`. A claim with no source is removed. For private
   cards, hunt specifically for: a number the digest's "Do not say" lists forbid, a story detail that is not in the
   story file, a merchant or coworker name, an invented quote, an opinion presented as experience, an answer that
   contradicts the résumé as submitted.
3. **Would it survive the interview.** For each weight ≥ 4 leaf, ask the three follow-ups a sceptical senior
   interviewer would ask next. If the cards do not answer them, add the answers (to the 追问 fold or as a card).
   Spoken answers: count the English words (≤ 130 pitch / why, ≤ 220 story); read them aloud in your head: a sentence
   nobody would say is rewritten.
4. **Self-contained and ordered.** Every term defined at first use or taught earlier in the node; steps rise in
   difficulty; no "上面", "见另一张卡".
5. **Binding rules.** No pointers (出处, URL, paths, family ids, "面经说"); no filler line; English terms with Chinese
   prose; phone layout; under ~650 汉字; general-domain cards carry no company talk and nothing about Chi; private
   material stays in `vault/private` and `sources/local`.
6. **Code.** Run every snippet meant to run in a scratch file under your scratchpad.
7. **Gate.** Run the gate block of `CARDS_TASK.md` on the part's cards after your fixes; all must pass.

## Output

Fix the cards in place (small and large). Log every change in
`research/companies/mercor/review/<unit>-<part>.md` (private units: `sources/local/plan/mercor/review/<unit>-<part>.md`):
a coverage table (point → card id), then one line per finding:
`card id | wrong / missing / unverified / weak / style | what was wrong | what you did`.

No git, no Anki, no subagents, no skeleton edits. Public units: at most 15 web fetches of primary sources; private
units: no web. Reply through the structured output.

## Finishing marker

End your review file with a line `DONE`. On a restart, a review file that ends with `DONE` means this part is already
verified: reply from it and change nothing.
