# LeetCode code: comment the non-obvious steps, drop what is not needed

Chi (2026-12-05), on two folded problems: 「这种没必要的尽量别写。另外代码都加点注释在不直接的地方」.
- LC 48 had `a = matrix` inside the inner loop only to shorten the swap line. Not needed: write
  `matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]`.
- LC 2482 returned `2 * (rows[i] + cols[j]) - m - n` with no hint where the formula comes from. Fixed:
  ```python
      cols = [sum(c) for c in zip(*grid)]   # zip(*grid) 逐列取
      # 行里 0 有 n - r 个、列里 0 有 m - c 个：
      # r + c - (n - r) - (m - c) = 2(r + c) - m - n
      return [[2 * (rows[i] + cols[j]) - m - n
  ```

Under a learning card, a folded problem shows only its statement and its code, not its 一句话. So the key step of every
solution must be readable from the code and its comments alone. Older rule, still in force: comments carry the
explanation, prose never repeats them.

## Input

`<work folder>/tasks.json`: a list of cards, each `{"card": <path>, "bodies": [<path>, ...]}` (paths from the repo root
`~/sessions/trellis`). Edit the card's code blocks and the main code block of each body (the first ```python block of
`## A`, or every block when `## A` has several solutions).

## Per file, one at a time (do not script the batch)

Read the card first, then each body. For every code block:

1. **Drop what is not needed.**
   - Aliases that only shorten a line (`a = matrix`), and any assignment repeated inside a loop that could sit outside.
   - Variables used once that add no meaning, dead code, redundant `list()` / `int()` / `sorted()`, an `else` after
     `return`.
   - `\` continuations made only to fit a width: there is no 60-character limit any more, code scrolls sideways on the
     card. One readable line wins.
   - Do not golf, do not change the algorithm, the template shape or the role names (`ans`, `f`, `st`, `left`/`right`,
     `dfs`, …): the card and its problems must still read as one pattern.
2. **Add a comment where a reader would stop.** Short spoken Chinese, at the end of the line, or on its own line above
   when longer than about 25 字. Typical places:
   - a formula or closed form: one line deriving it (as LC 2482 above);
   - index arithmetic: `+ 1`, `- 1`, `n - 1 - i`, `i - k`, a half-open bound, a sentinel row or column;
   - why a key, a tuple order or a tie-break: `(dist, i)`, `key=lambda t: t[1] / t[0]`, `reverse=True`;
   - the invariant or stop condition of a `while`, why `<` and not `<=`, why `left + 1 < right`;
   - Python idioms that hide meaning: `zip(*grid)`, `~i`, `divmod`, `heapreplace`, `x & -x`, `nonlocal`, slicing with a
     step, `or` / `and` returns, `defaultdict` defaults, `cache` on a nested function;
   - what a returned or stored value means when the name alone does not say it (`f[i][j]`: 前 `i` 个…).
   Do not comment the obvious (`n = len(nums)`, `ans += 1`, a plain loop). Keep good existing comments; fix wrong ones;
   shorten long ones. A short function that is already clear may stay as it is.
3. **Check.**
   - Comment-only change: the block still parses (`python3 -I -c "import ast,sys; ast.parse(open(sys.argv[1]).read())"`
     on the extracted code).
   - Any code change: test as `lc-style-rewrite.md` step 5 says (the statement's examples, a brute force or the old
     code, ≥ 500 random small cases, `python3 -I`). If you are not sure a change is safe, leave the code.
   - If the edit made a 一句话 / 易错点 / 追问 line wrong (a renamed variable, a removed step), fix that line too.

Gates for the batch: `uv run python scripts/plain_style.py <files you changed>` and `uv run python scripts/lc_refs.py`,
both ok.

## Output

Edit in place. Write `<work folder>/report.json`: one object per file,
`{"file", "change": "comments" | "code" | "none", "test": "<test file or null>", "note": "<one line>"}`.
End your reply with the counts and the five files where you are least sure the comments are right or helpful.
No git, no Anki, no subagents, no files outside your tasks.

Resume rule: if `report.json` exists, skip files it already lists.
