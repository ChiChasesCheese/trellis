# Verifier: 它在哪儿 bullets on LeetCode learning cards

The writer (`research/agents/lc-card-hooks.md`, no web) added 场景 / 一眼认出 / 它在哪儿 to a batch of learning cards and wrote
`<work folder>/report.json` with a claimed source per 它在哪儿 bullet. Chi uses these bullets as interview talking points,
so a wrong detail is worse than no bullet. Chi: 「尽量别牵强附会 没有就算了」.

For every 它在哪儿 bullet on the batch's cards (the card file is the truth; the report only helps):
- Check the specific claim (which structure, which function or file, why) against primary sources with WebSearch /
  WebFetch: source code on GitHub, official docs, RFCs, papers.
- correct → leave it; partly wrong → fix the wording to what the source says; unverifiable, wrong, a textbook link or a
  loose analogy → delete it. A card left with no bullet loses the whole 它在哪儿 part. Do not add new bullets.
- Read each 场景 and 一眼认出 for technical errors and fix only real errors.

Edit only those three parts. Then from the repo root run `uv run python scripts/plain_style.py <the batch's cards>` and
`uv run python scripts/lc_refs.py`; both must print ok. Write `<work folder>/verify.json`: one object per bullet
`{"card", "bullet", "verdict": "ok|fixed|deleted", "source": "<URL>", "note"}`. End your reply with counts per verdict and
any bullet you kept but find borderline. No git, no Anki, no subagents.
