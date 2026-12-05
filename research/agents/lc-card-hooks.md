# LeetCode learning cards: scene, recognition signals, real systems

Chi (2026-12-05): the pattern cards read like formula sheets. 「1+2+3 吧，多搞点对应知识点的真实场景/工具应用，这样面试也有话说，
透露我的深度和对算法数据结构的热情」. Each learning card (`lct-learn-*.md`, shape in `research/agents/lc-learning-cards.md`)
gains three short parts. Nothing else on the card changes.

## The three parts

```
## A
**场景。** 2–3 sentences: a concrete moment in a real program where you need this move, told as a problem, ending on the
question the move answers. Second person, spoken Chinese. Example (括号): 你在写代码编辑器，光标停在 `)` 上，要高亮跟它配对的
`(`。往左扫时，中间已经配好对的括号怎么跳过？
**一句话。** (unchanged)
**一眼认出。** 3–5 statement signals separated by 「、」 or a short list: wording, constraints or asked quantities that point
to this leaf (and, when useful, one signal that looks similar but belongs elsewhere: 「看着像…其实是…」).
… (例子 / diagram / code / 要点 / 易错点 unchanged)
**它在哪儿。** 0–4 bullets (optional, see below), `- **<tool or system>：** <which part uses the move, and why this structure fits there>`.
**对应题目。** (unchanged)
```

## What makes a good 它在哪儿 bullet

Chi approved the samples (2026-12-05): 「可以 干就完了 尽量别牵强附会 没有就算了」. So 它在哪儿 is **optional**: write it
only with real tools or systems you are sure of. Textbook links (「图论里的…」, 「教材上的…」) and loose analogies do not
count. No solid bullet → leave the whole 它在哪儿 part out. One solid bullet is fine. 场景 and 一眼认出 are on every card;
a 场景 may be a plain problem story when no real program fits naturally, never a forced one.

- **Real and specific.** A named tool, library, kernel, database, protocol or product feature, and the exact part:
  「CPython `heapq.merge`：k 个有序迭代器各出一个头放进堆…」, 「LevelDB / RocksDB compaction：多个有序 SSTable 多路归并…」,
  「`git bisect`：在好坏两次提交之间二分找第一个坏提交」. Not 「数据库里常用」, not 「很多系统都用」.
- **True.** Only facts you are sure of. If you would have to guess a detail (which kernel version, which data structure
  a product uses internally), leave the detail out or drop the bullet. For every bullet, the report must give where it
  can be checked (source file, doc page, RFC, paper); a verifier will check each one.
- **Says why**, in a clause: why a heap and not a sorted list, why the window and not recomputing. That clause is what
  Chi can say in an interview to show depth.
- Prefer things a backend engineer meets: language runtimes and standard libraries, databases and storage engines,
  OS schedulers and memory, networking (TCP, rate limiting, load balancers), message queues, compilers and parsers,
  editors and version control, monitoring (percentiles, sliding windows), search and caches.
- Spread: not four bullets from one product.

## Rules

- Every line carries information not elsewhere on the card; no meta sentences, no 「面试时可以说…」 framing, no hype words
  (「非常」「强大」「经典」 …). Spoken, direct Chinese; English terms for named tools and APIs.
- 场景 must not give away the code; it sets up the question. 一眼认出 signals are about the problem statement, not the
  solution.
- Terms only as defined earlier on the card or in one clause.
- `uv run python scripts/plain_style.py <files>` must be ok; `uv run python scripts/lc_refs.py` must stay ok (do not name
  new LC problems in these parts).

## Output

Edit the cards in place (only the three parts). Write `<work folder>/report.json`: per card
`{"card", "scene", "signals", "uses": [{"bullet": "<text>", "check": "<where to verify>", "confidence": "high|medium"}]}`.
End with the five bullets you are least sure are accurate. No subagents, no web, no Anki, no git.
