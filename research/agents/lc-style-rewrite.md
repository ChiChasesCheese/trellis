# LeetCode bodies: rewrite in the learning card's template

Chi (2026-12-02): a learning card and the problems of its leaf folded under it must read as one pattern applied N times
(`research/agents/lc-learning-cards.md`, "One style per card"). An audit (`lc-style-audit.md`) listed where a problem body
differs from its card. You rewrite those bodies. Chi's decisions:

- The **main solution follows the card's template** even when the problem's current code is simpler or a different
  classic (center expansion vs the card's Manacher, greedy vs the card's buy/sell table, Prim vs the card's Kruskal,
  last-index jump vs the card's `cnt` + `while`). The old approach survives as **one line in 追问**:
  `- 还有别的写法吗？：<one sentence naming the idea and its cost>`. Replace an existing 追问 line if one already says it;
  keep 追问 at most three lines.
- **Names** follow the card for the same roles (`ans`, `f`, `st`, `cnt`, `left`/`right`, `dfs(i)` with loop var `j`, …).
- **Monotonic stack**: the card's direction (right to left, read the top after popping). LC 503 and other circular
  cases: two laps, right to left, with a comment.
- **Binary search**: the card's open interval: `left`, `right` with check(left) false and check(right) true (or the
  card's own invariant), `while left + 1 < right`. Inline the loop: a body never calls a helper defined only on the card.

## Input

A JSON list, one task per problem body: `body` (path from the repo root `~/sessions/trellis`), and `findings`: the card
id and file, `kind` (approach / shape / names), the card's template, what the problem does, the suggested fix.

## Per problem, one at a time (do not script the batch)

1. Read the card file (its code blocks are the template) and the body.
2. Rewrite the body's **main solution** (the first ```python block of `## A`, or the block after 「最优解：」 when the body
   opens with a 简单解法). Keep the function name and signature the body already has. Do not touch `## Q`.
3. Code rules: no imports, no type hints, at most 60 characters per line, comments explain the code (Chinese), recursive
   DFS where the card recurses, **full DP tables, no rolling arrays** (compression only on its own technique leaf).
   Imports are left out by convention: names from `math`, `functools`, `collections`, `heapq`, `bisect`, `itertools`
   (and `SortedList`) are used as if imported; your test file imports them. Use what the card uses, not more.
4. Update the prose that the new code made wrong: **一句话** (names the card's move for this problem), **易错点** (each a
   real bug of the new code with a tiny input and the wrong vs right output; recompute every number), **复杂度**,
   **追问** (the old approach line, see above). Leave 同模式 alone.
5. **Test it.** Write `<slug>_test.py` in your work folder (given in the prompt): the new function, a brute force or the
   old function from the body, the examples from the statement, and at least 500 random small cases comparing them. Run
   it with `python3 -I <file>`. A body is done only when its test prints ok.
6. If the suggested fix is wrong on inspection (the card's template truly cannot express the problem, or the problem
   does not belong to the card's pattern), leave the body unchanged and record why.

## Output

Edit the body files in place. Write `<work folder>/report.json`: one object per task,
`{"slug": ..., "status": "done" | "skipped", "test": "<test file name>", "note": "<one line: what changed, or why skipped>"}`.
End your reply with the counts and the three rewrites you are least sure of. Commit nothing; do not edit learning
cards, other bodies, or anything outside the bodies listed in your input.

Resume rule: if `report.json` exists, skip the slugs it already lists as done or skipped.
