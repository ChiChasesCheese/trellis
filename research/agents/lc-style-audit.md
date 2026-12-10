# LeetCode learning cards: one style per card (audit, read-only)

Chi (2026-12-02): every problem folded under a learning card should read as the card's pattern applied again, in the
card's own template. The 分组循环 card taught `start = i` / inner loop to the group's end / 组后统计, but LC 696 below it
used `pairwise`, LC 413 a DP, LC 845 a peak expansion, LC 228 `i, j` pointers. That card is fixed; you audit the rest.

## Input

A bundle file: for each learning card, its code (`### card code`) and the main solution of each problem of the same
leaf that folds out under it (`### LC n  problems/<slug>.md`). Problems borrowed from other leaves are already left out.

## What counts as a mismatch

Judge each problem against the card's code, card by card (read each pair; do not script it):

- **approach**: the problem solves the leaf's pattern a different way than the card teaches (DP instead of the card's
  loop, `pairwise` instead of the card's inner while, two pointers instead of the card's window, iterative instead of
  the card's recursion). This is the main target.
- **shape**: same idea, but a visibly different skeleton for the same step (e.g. `for i in range` with manual state vs
  the card's `while` with `start`; left/right shrink written another way; the template's order of steps changed).
- **names**: same skeleton, different names for the same roles (`j` vs `start`, `cur` vs `run`, `l`/`r` vs
  `left`/`right`, `res` vs `ans`). Report only when the card fixes a name the problem breaks.

Not a mismatch: extra logic the problem genuinely needs; a different approach where the card itself says the problem is
a variant needing it (its 要点 names the change); helper names; comments; a card that shows several templates when the
problem follows one of them.

When a card has no single template (a mixed "其他" leaf, or the card's code is unrelated snippets), say so once and skip it.

## Output

Write `findings_<n>.json` next to the bundle (n = the bundle number): a JSON list, one object per mismatch:

```json
{"card": "lct-learn-...", "slug": "...", "lc": 696, "kind": "approach|shape|names",
 "card_template": "one line: the card's skeleton for this step",
 "problem_does": "one line: what the problem's code does instead",
 "fix": "one line: how to rewrite it in the card's template, or 'keep' with the reason if rewriting would be wrong"}
```

Plus one object per skipped card: `{"card": "...", "skip": "reason"}`. End your reply with the counts per kind and the
three findings you are least sure of. Edit nothing in the repo.

Resume rule: if `findings_<n>.json` exists, read it and continue after the last card it covers.
