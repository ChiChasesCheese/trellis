# LeetCode DP in three stages, backtracking in one marked template

Chi (2026-12-16), on LC 1143 / LC 72 folded under the LCS card: 「所有这些 dp 题 如果是优化写法 能不能朴素写法先行？
dfscache 然后二维 最后再降维 并且风格模版都统一一下 回溯也是 标注剪枝和核心 核心模板保持一致」, and on the old
`pre, cur = f[i], f[i + 1]` rows: 「ij 都写出来就行 没必要 pre cur」. This replaces the old rule "full DP tables, no
rolling arrays" (`lc-style-rewrite.md`): compression now appears, but only as the last stage.

**Approved samples — read them first, they are the spec:**
- DP learning cards: `vault/interviews/core/leetcode/tree/cards/dp/dp.1.1/lct-learn-dp-1-1.md`, `dp.4.1.1/lct-learn-dp-4-1-1.md`, `dp.3.1/lct-learn-dp-3-1.md`
- DP bodies: `vault/interviews/core/leetcode/problems/{climbing-stairs,longest-common-subsequence,edit-distance,partition-equal-subset-sum}.md`
- Backtracking cards: `tree/cards/list-tree-backtracking/list-tree-backtracking.4.{1,3,4}/lct-learn-*.md`
- Backtracking bodies: `problems/{combination-sum,permutations}.md`

## DP: the stages

In `## A`, the code becomes labelled stages, each label a bold paragraph, exactly these forms:

```
**① 记忆化搜索。**

```python … ```

**② 递推。** <one line: how dfs becomes the table — `dfs(i, j)` 换成 `f[i][j]`，出口变成…，填表顺序…>

```python … ```

**③ 空间优化。** <one line: what each cell reads, why the loop direction>

```python … ```
```

- **① 记忆化搜索**: `@cache` on an inner `dfs`. Parameters mean prefix lengths where the problem allows it
  (`dfs(i, j)` = `a[:i]`, `b[:j]`; base case at `0`), so that ② uses **the same indices**: `f[i][j]` is `dfs(i, j)`,
  the base case becomes row/column `0`. Use `x = nums[i - 1]` inside. Interval DP keeps closed intervals `dfs(i, j)`
  (then ② fills `i` downward, `j` upward). Comment the meaning of `dfs` on its `def` line, each base case, each choice.
- **Keep the problem's approach.** Restructure into stages; do not change the state definition or the recurrence to
  fit a prefix style (a body that runs "from here to the end" keeps its suffix `dfs` and ② fills downward). Change the
  approach only when the card's template demands it, and say so in the report.
- **Base cases read naturally** (`if i == 0 or j == 0: return 0`). No sentinel tricks such as
  `int((i, j) == (0, 1))`. **Grids**: `dfs(i, j)` is the cell `(i, j)` (0-based): `if i < 0 or j < 0: return 0`
  (or `inf`), `if i == j == 0: return grid[0][0]`; ② shifts by one, `f[i + 1][j + 1]` = `dfs(i, j)`, with the comment
  `# f 整体右下移一格：第 0 行、第 0 列是出界`, and the start cell set explicitly. Say "下标整体加一" in ②'s label line.
- **② 递推**: the literal translation of ①. Full table, `f[i][j]` written out — **no row aliases** (`pre, cur = f[i],
  f[i + 1]` is banned). Iterate with `enumerate(xs, 1)` when the item is needed: `for i, x in enumerate(nums, 1):`.
  Comment `# 出口 dfs(0, j) = …` where the initial values are set.
- **③** only when it is a real, standard reduction: 2-D → one row (with a `pre` scalar for the upper-left cell when
  needed; 0-1 knapsack `j` downward, complete knapsack `j` upward), 1-D → a few variables. Label it `**③ 空间优化。**`.
  On an optimisation leaf (前缀和优化, 单调队列优化, 矩阵快速幂, 字典树, 换根, …) the naive `O(n²)` (or whatever)
  recurrence is ① and ②, and the leaf's technique is ③ labelled by its name: `**③ 单调队列优化。**`,
  `**③ 前缀和优化。**`. If both a technique and a space reduction apply, the technique is ③ and the space reduction is
  dropped (one line in 追问 at most).
- **Fewer stages** when a stage would be fake:
  - tree DP / 换根 / 树上 DFS: the recursion is the algorithm — one block, no labels (换根 card: ① naive re-root per
    node may be skipped if it is not a recurrence).
  - digit DP: ① only is the standard; ② only if it is short and natural. One block → no label.
  - 状压 DP: ① `dfs(mask, …)` and ② table over masks; ③ usually none.
  - a body in a DP leaf whose solution is not DP (greedy, math): leave the approach, just apply the no-alias rule.
  - only one block → no `①` label at all.
- Keep the **function name and signature** the body already has; all stages use the same name (they are alternatives).
- No imports, no type hints, ≤ 60 characters a line where possible (comments may push it), Chinese comments that
  explain the step, no needless lines.

**Prose to update** (leave `## Q` and **同模式** alone):
- **一句话**: in dfs words (what `dfs(…)` means and how it recurses).
- **复杂度**: `时间 O(…)；空间 ① ② O(…)，③ O(…)` (or the technique's cost).
- **易错点**: keep the true ones (re-word to the new code), add at most two stage-specific ones that are real for
  this problem: missing `@cache`, recursion depth over 1000 for ① when `n` can be ~1000+ (「提交时用 ②」),
  ③ missing `pre` / wrong loop direction / forgetting to reset column 0. Each with a tiny input and wrong vs right
  output **that your test actually printed**.
- **追问**: drop lines that ③ now answers (「能省空间吗？」「还有别的写法吗？：滚动…」). Keep at most three.

**Learning cards** (`lct-learn-*.md`): the main code block becomes the same stages (keep the card's function names;
a card with two functions: stage the main one, keep the second only if the 要点 needs it, otherwise it folds out from
its own body). Update 一句话/要点/易错点 that mention the old code. Do not touch 场景, 一眼认出, 它在哪儿, SVG, 对应题目,
except an SVG caption naming a variable that no longer exists. A card's leaf-mates follow the card's ① ② ③ shape and
names (`f`, `dfs`, `x`, …).

## Backtracking: one template, marked

```python
ans, path = [], []
def dfs(i):                          # 从 nums[i:] 里选下一个
    if <终点>:                        # 【核心】收答案
        ans.append(path.copy())
        return
    for j in range(i, n):
        if <不可能出答案>:             # 【剪枝】why
            break                    # or continue
        path.append(nums[j])         # 【核心】选
        dfs(j + 1)                   # 【核心】往下走：…
        path.pop()                   # 【核心】撤销
```

- Tags in comments, exactly: `【核心】收答案`, `【核心】选`, `【核心】往下走`, `【核心】撤销`, `【剪枝】`.
- `path.append` / `path.pop()` (no `path[i] = …` overwrite), `path.copy()` (not `path[:]`), permutations with
  `used = [False] * n` (set before append, reset after pop). Grid / board problems: mark the cell = 选, unmark = 撤销.
  String building may pass `path + c` only when the card does; prefer the shared `path` list + `''.join(path)`.
- `【剪枝】` marks every check that cuts a branch before recursing: bound (sum exceeded, too few left), feasibility
  (N-queens conflict, invalid segment), same-level duplicate skip (LC 40/47/90). The `used[j]` skip in permutations is
  part of the search space, not pruning: plain comment.
- The card's view decides the loop: 枚举选哪个 (default) or 选或不选 (only where the card teaches it).
- Prose: 一句话, 易错点 (real bugs of the new code, tested), 复杂度 if changed.

## Test every file

For every body and card you change, write `<slug>_test.py` in your work folder: all stages, a brute force (or the old
code from git: `git show HEAD:<path>`), the statement's examples, and ≥ 500 random small cases asserting **every stage
equals the brute force**; run it with `python3 -I <file>` (imports `functools.cache`, `math`, `collections`, … in the
test). Also run each 易错点 input through the buggy variant and print the result — the numbers on the card must be the
printed ones. A file is done only when its test prints ok.

## Input / output

Your prompt names a task file (JSON list of leaves: `leaf`, `card` (path or null), `bodies` (paths)) and a work folder.
Work leaf by leaf: the card first, then its bodies. Edit in place. Write `<work folder>/report.json` as you go:
`{"path": …, "status": "done" | "skipped", "test": …, "note": "<one line>"}`. Resume: skip paths already in report.json.
Commit nothing, do not run Anki tools, edit only the files in your task file. End your reply with counts and the three
changes you are least sure of.
