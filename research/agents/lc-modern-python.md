# LeetCode bodies: modern, moderately pythonic code

Chi (2026-12-03), on LC 1801 storing `-price` with a lambda per side: 「这些转负数的感觉实在没必要吧 能不能适度 pythonic
并且用新 python 的写法？保持简洁易懂」, then 「改掉 别的最佳实践也可以看看有没有出入」. Python is 3.14 (`python3`).
Already done: heap leaf 5.1 (card + bodies), the Millennium problems, and a mechanical pass (no `heapq.` / `collections.`
prefixes, `inf` not `float('inf')`, `ord(c) - ord('a')` not `- 97`, `pairwise(a)` not `zip(a, a[1:])`, `10**9 + 7`).
Reference rewrites: `problems/last-stone-weight.md`, `problems/number-of-orders-in-the-backlog.md`.

## What to change

**Max-heaps** (task flag `max-heap by negation`): use `heapify_max`, `heappush_max`, `heappop_max`,
`heapreplace_max`, `heappushpop_max` with the real values; no stored negatives, no `-h[0]`.
- Tuple keys: when every field that matters sorts descending, push the plain tuple to a max-heap. When directions mix
  (e.g. max priority, then smallest id), pick whichever form needs fewer negated fields and say why in a comment; a
  single negated tie-breaker is fine.
- Never change a heap element in place on a field the heap compares (a max-heap breaks on ties): pop and push back,
  or `heapreplace_max`.
- Two-heap patterns (median): the left half is a max-heap with `*_max`; e.g.
  `heappush_max(l, heappushpop(r, num))`.
- Dijkstra on "maximise the minimum / the product": a max-heap of `(value, node)`.
- On a learning card (`lct-learn-*.md`) also fix its prose and SVG text that says 存负数 / 相反数, and add one 追问 line
  `- 平台不到 3.14？：没有 `*_max`，存相反数进小根堆，取出时再取负。` (bodies do not get this line).

**Idioms** (other flags; the flag only says where to look):
- `for i in range(len(a))` where the index is only used as `a[i]` → `for x in a`; index and value → `enumerate`;
  parallel lists → `zip`. Keep `range(len(...))` when the index itself is the point (two pointers, DP tables, `i + 1`
  lookups, building by position).
- A dict used only as a counter with `.get(x, 0) + 1` → `Counter` / `defaultdict(int)` and `cnt[x] += 1`.
- `if x > ans: ans = x` with nothing else in the branch → `ans = max(ans, x)`.
- Strings built by prepending or `+=` in a loop → list + `''.join(...)` only when it is quadratic on a long input;
  a few characters are fine.
- `sorted(...)[::-1]` → `sorted(..., reverse=True)`; `== True`, `len(x) == 0`, `not x in`, `type(x) ==` → the plain form.
- Modern stdlib where it reads clearer: `@cache`, `pairwise`, `accumulate(a, max)`, `divmod`, `math.lcm`/`comb`/`isqrt`,
  `bisect` with `key=`, `str.removeprefix`, `itertools.batched`, `Counter.total()`, `max(..., default=0)`.
- Do **not**: change the algorithm, golf into one-liners that hide the pattern, add type hints or imports, rename
  roles the leaf's learning card fixes (`ans`, `st`, `cnt`, `left`/`right`, `f`, `dfs`), or touch `## Q`.

Most flagged files need no change. Leave them alone; that is a fine outcome.

## Per changed body

1. Edit the code. Same code rules as `research/agents/lc-style-rewrite.md` (no imports, comments in Chinese explain
   the code, keep comment columns aligned, full DP tables).
2. Fix prose the new code made wrong: 一句话, 易错点 (each a real bug of the new code with a tiny input and the wrong vs
   right output — recompute it), 复杂度, 追问. Keep 追问 at most three lines.
3. Test: `<work folder>/<slug>_test.py` with the new function, the old function from the body, the statement's
   examples and at least 300 random small cases; imports at the top of the test file; run with `python3 -I`.
   A body is done only when its test prints ok. Pure renames (`ans = max(ans, x)`) still get the quick test.

## Output

Edit the files in place. Write `<work folder>/report.json`: one object per task,
`{"slug": ..., "status": "changed" | "unchanged", "test": "<file or null>", "note": "<one line>"}`.
Also list in the report under `{"elsewhere": [...]}` up to ten non-idiomatic patterns you noticed that recur across
the tree (pattern + two example slugs) without fixing them. End your reply with counts and the three changes you are
least sure of. Commit nothing; edit only the files in your task list.

Resume rule: if `report.json` exists, skip the slugs it already lists.
