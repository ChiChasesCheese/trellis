# Learning cards for leaves of the LeetCode tree — writer's brief

A leaf of the 0x3F knowledge tree (`skeleton/leetcode-tree.yaml`, cards in `vault/interviews/core/leetcode/tree/cards/`)
starts with one learning card, `lct-learn-<leaf id with dots as dashes>`: the technique of that leaf, taught once, before
its problems. Chi memorises patterns: the card is short, every line carries information the card has nowhere else.

## Your task

The orchestrator names the leaves. For each leaf:

1. Read the leaf in `skeleton/leetcode-tree.yaml` (its path of titles and, for our own leaves, `summary`), the stubs in
   its folder (`vault/interviews/core/leetcode/tree/cards/<list>/<leaf id>/lct-*.md`) and the problem bodies they point
   to (`vault/interviews/core/leetcode/problems/<slug>.md`). If 0x3F wrote an article for the technique it is in
   `sources/local/lc/0x3f/articles/`; read it when present.
2. Write `vault/interviews/core/leetcode/tree/cards/<list>/<leaf id>/lct-learn-<leaf-id-dashed>.md`.
3. Run every code block (`uv run python`) against a few asserts, including the edge cases the card names. Keep the
   test scaffolding in `/tmp/learn_<leaf>/`; never on the card.

## The card (copy the shape of `vault/interviews/core/leetcode/tree/cards/math/math.1.12/lct-learn-math-1-12.md`)

```
---
id: lct-learn-<leaf-id-dashed>
node: <leaf id>
type: qa
step: 1
---
## Q
**<list title> › … › <leaf title>**｜学习卡

套路是什么？

## A
**一句话。** …
**例子。** a tiny worked example, as a short list of steps (or a table / diagram)
```python … ```   the leaf's 2–4 most asked problems, one function each, `# LC n` on the def line
**要点。** 2–4 bullets, `**<phrase>：** <one or two sentences>`
**易错点。** 1–3 bullets, same form
**对应题目。** LC n 名称、LC n 名称、…
```

- **一句话** names the move a learner must recognise and execute, in plain Chinese, the English term in parentheses once.
- **Code:** no imports, no type hints, at most 60 characters per line; comments explain the code, prose never restates it.
  Recursive DFS where a tree or graph is walked. The code must agree with the problem bodies (same approach).
- **对应题目** lists every problem the card names anywhere (code comments, 例子, 要点, 易错点), not only the leaf's
  main ones: the build folds each listed problem's statement and code under it, and Chi needs the code of every problem
  the card mentions (2026-12-02). A named problem needs a body in `problems/`; `uv run python scripts/lc_refs.py` checks.
- **One style per card** (Chi, 2026-12-02): every problem of the leaf folded under the card is written in the card's
  template (same loop shape, same variable names for the same roles), so the card reads as one pattern applied N
  times. A problem borrowed from another leaf keeps its own leaf's style. Example: 分组循环 (sliding-window.6) uses
  `start = i` / inner loop to the group's end / 组后统计 in all seven bodies, none with `pairwise` or `i, j`.
- **要点** are what makes the technique work and when it applies (why it is right, the variants, how to spot it);
  **易错点** are real bugs with a tiny input that shows them where one exists.
- Only terms taught earlier or defined in one line on the card. Chinese prose, spoken and direct; no citations, no meta
  sentences ("本卡介绍…"), no interview tails.
- **场景 / 一眼认出 / 它在哪儿** (Chi, 2026-12-05; all deck cards have them): every card opens its answer with **场景。**,
  puts **一眼认出。** after 一句话 and, only when a real tool or system uses the move, **它在哪儿。** before 对应题目. Rules and
  the verify step: `research/agents/lc-card-hooks.md`, `lc-card-hooks-verify.md`.
- A leaf of mixed problems ("其他") still gets one card: name the shared idea if there is one, else give each problem's
  key move as its own bullet under one 一句话 that says what ties them.
- **DP and backtracking code** (Chi, 2026-12-16): DP in labelled stages ① 记忆化搜索 → ② 递推 (full table, no row
  aliases) → ③ 空间优化 or the leaf's technique; backtracking in one template with 【核心】/【剪枝】 comments.
  Rules: `research/agents/lc-dp-stages.md`.

## Gate and report

- `uv run python scripts/plain_style.py <your files>` must be ok.
- Do not touch Anki, git, other cards or bodies. No subagents, no web.
- Final message: the files written, the asserts each code block passed, and the one claim per card you are least sure of.
