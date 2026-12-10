# LeetCode learning cards: swap cold problems for hotter ones of the same leaf

Chi (2026-12-05): 「换 47 尽量提高完成模式卡后的题目频次覆盖率。另外别牵强附会，尽量确实符合当前叶子知识点和书写模式模板」.
A learning card (`lct-learn-*.md`) lists its problems on the **对应题目** line; the build folds each one's statement and
main code under the card. Some listed problems are rarely asked. You replace each with a more asked problem **of the same
leaf**, but only where the new problem truly is this leaf's technique and its solution is naturally the card's template.

Read first: `research/agents/lc-learning-cards.md` (card shape, rules) and `research/agents/lc-style-rewrite.md`
(body code rules, one style per card, the test). Both apply in full.

## Input

`<work folder>/tasks.json`, one object per card: `file` (card, path from the repo root `~/sessions/trellis`), `leaf`,
`swaps` (`out`: the cold LC number now on the card; `in`, `in_slug`, `in_title`, `in_rank`, `in_body`: the proposed
replacement; `out_in_code`: the card's code solves the cold one), `alternates` (other problems of the same leaf, hotter
than rank 500 and on no learning card) and `line_ranks` (frequency rank of every problem on the line; lower is more asked;
null = no company record). Bodies live in `vault/interviews/core/leetcode/problems/<slug>.md`.

## Per card, one at a time (do not script the batch)

1. Read the card, the leaf's 0x3F article if one exists (`sources/local/lc/0x3f/articles/`), the bodies of the problems
   now on the line, and for each proposed `in` its body (or, if `in_body` is false, the problem itself: title and slug
   are enough to recall it; do not browse).
2. **Fit test, per swap.** Accept only if both hold:
   - the problem's standard interview solution *is* this leaf's move (not a different technique that happens to sit in
     0x3F's list for this leaf, not a stretch like "it also uses a stack somewhere");
   - its main code can be written in the card's template (same loop shape, same names for the same roles) without
     contortions.
   If the proposal fails, try the `alternates` in order with the same test. If none fits, keep the cold problem and
   record why in one line. A swap you reject is a good outcome; a forced one is a bug.
3. **The body of an accepted problem.**
   - Body exists: make its main solution follow the card's template per `lc-style-rewrite.md` (most need no change; if
     it already matches, leave it). Fix 一句话 / 易错点 / 复杂度 / 追问 the change made wrong.
   - No body: write `problems/<slug>.md` in the shape of `problems/minimum-add-to-make-parentheses-valid.md` (front
     matter `slug:` only; `## Q` with `**LC n 中文名**｜Difficulty` and a 1–2 line statement; `## A` with 一句话, the
     code, 复杂度, 易错点, 追问 ≤ 3 lines, 同模式 naming the card's other problems). No SVG needed. Spoken, direct Chinese.
   - Either way, test it as `lc-style-rewrite.md` step 5 says (brute force or a second method, the statement's examples,
     ≥ 500 random small cases, `python3 -I`). Design problems: a randomized operation sequence against a naive model.
4. **The card.**
   - Replace each accepted `out` on the 对应题目 line with `LC n 中文名` of the new one.
   - Remove every other mention of the `out` problem on the card (要点, 易错点, code comments). If `out_in_code` is true,
     the code block function for it is replaced by one for the new problem in the same template (or, when the new
     problem does not suit the code block, the block keeps the other functions only); the card's code still covers the
     leaf's 2–4 most asked problems; test any code you change the same way.
   - If an accepted problem deserves a 要点 bullet (a real variation of the move), add one short bullet; keep 要点 at
     most four bullets. Do not pad.
   - Reorder the 对应题目 line: first the problems the card's code solves, in code order; then the rest by `line_ranks`
     (and `in_rank`) ascending, unranked last.
   - Leave the cold problem's own body untouched (it stays in the bank, just not on this card).
5. Gates: `uv run python scripts/lc_refs.py` (no gap for your cards) and `uv run python scripts/plain_style.py <files you
   changed>` ok.

## Output

Edit the card and body files in place. Write `<work folder>/report.json`: one object per swap,
`{"card": ..., "out": n, "in": n | null, "status": "swapped" | "alternate" | "kept", "body": "unchanged" | "rewritten" |
"new" | null, "test": "<file or null>", "note": "<one line: why it fits, or why rejected>"}`.
End your reply with the counts and the three swaps you are least sure fit the leaf. Commit nothing; touch no Anki, git or
files outside your cards and the bodies of the problems you add. No subagents, no web.

Resume rule: if `report.json` exists, skip the swaps it already lists.

## Append mode (Chi, 2026-12-05: 「appendonly」)

When the prompt says append mode, the input is `append_tasks.json` slice: per card `candidates` (same leaf, rank < 500, on
no learning card) instead of `swaps`. Nothing leaves the card:
- Apply the same fit test to each candidate; reject freely.
- An accepted problem joins the 对应题目 line; its body follows the card's template (rewrite or new, tested, as above).
- Add a 要点 bullet only for a real variation of the move, 要点 at most four bullets; otherwise the line alone is enough.
- Reorder the whole line: problems the code solves first (code order), then the rest by rank ascending, unranked last.
- Report one object per candidate: `{"card", "n", "status": "added" | "rejected", "body", "test", "note"}`.
