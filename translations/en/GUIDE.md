# Translating the Atlas into English

Reader: a software engineer who reads no Chinese and studies from these cards. The English must read as if it had been
written in English, and must say exactly what the Chinese says. Decisions: ADR 0021, 0022. Tool: `scripts/translate.py`.
Terms: `terms.tsv`; those that occur in a piece are listed at its head, with the official titles of its LeetCode problems.

## The work

`DIR/<domain>-<n>.src.md` holds texts under marks: `=== <id>` opens one, `--- t|s|q|a` starts a field (title, summary,
question, answer). For each write `DIR/<domain>-<n>.en.md` with the same marks in the same order, the English under each.
Write it yourself, text by text: no script, no translation service, no agents of your own. A field empty in Chinese stays
empty.

**⟦n⟧ stands for a code block or a drawing.** Keep every mark, once each, in its place.

- `⟦2⟧` alone: nothing in it to translate. Write `⟦2⟧`.
- With lines inside, those to translate are marked `>`. Write back **only those**, whole, with their number, and close it:

      ⟦1⟧
      9>         pairs += seen[mask]     # pair it with every earlier word of the same mask
      ⟦/1⟧

  Lines marked `|` are there to read; leave them out (write `7> …` only if a border has to move with its words). Keep the
  code and the indentation of a line exactly; only comments and strings meant for the reader change. In a drawing the lines
  are its labels, each with room for about twice as many Latin letters as it has Chinese characters: use the shortest
  wording that is still words ("may be wrong", not "false +"); a label a little too long is better than a riddle.

After each file run

    uv run python scripts/translate.py check DIR/<domain>-<n>.en.md

and mend what it lists (it finds lost code, numbers, tags, leftover Chinese, labels that are too long; it cannot find a
wrong meaning). If it is wrong about something, leave it and say so in your report. Do not run `import`. If an `.en.md`
already exists and passes, skip it.

## Rules

1. **Meaning first.** Translate the claim, not the words. Keep every condition, number, unit, negation and degree of
   certainty. If the Chinese is unclear or looks wrong, translate what it says and list the id in your report.
2. **The field's own terms**, as listed at the head of the piece unless the sentence plainly means something else. One
   Chinese term, one English term within a subject. A LeetCode problem goes by its official title; 灵神题单 is "0x3F problem
   list". Kafka: 不彻底的首领选举 unclean leader election; 压实 / 压缩日志 compacted (not compressed) log; 非同步分区
   under-replicated partition; 延展集群 stretch cluster; 数据池 sink; 可重试 retriable.
   The tags after a card's title, after a plain ` | `: 通览 Overview; 摘要 Summary; 前置 Prerequisite; 必会 Must know; 考点 What
   is tested; 练习 Practice; 面试 Interview; 追问 Follow-up; 拓展 Going further; 加分 Bonus; 补充 Extra; 出处 Sources.
   TCP: 半连接队列 SYN queue; 全连接队列 accept queue. HTTP: 强缓存 fresh cache hit; 协商缓存 revalidation.
   讲明白 In detail; 可能问法 Likely questions; 跨题模式 Cross-problem pattern (共性 Common ground, 对比 Compare, 怎么选 How to
   choose, 易错 Pitfalls); 学习卡 Learning card; 缓存击穿 hot key stampede; 惊群 thundering herd; 剑指 Offer 09 is LCOF 09; 补充题
   Extra problem.
   编排 orchestration; 编舞 / 协同式 choreography; 冻结 (money) hold; 资深加分 Senior bonus; 练习题 Exercise.
   Backtracking: 【核心】 [core]; 【剪枝】 [prune]; 收答案 collect; 选 choose; 往下走 go down; 撤销 undo.
   DP versions ①②③: Memoization, Bottom-up, Space optimization. 剑指 Offer N: LCOF N; 面试题 N: LCCI N.
   0-1 背包 0-1 knapsack; 划分型 DP Partition DP; 对应题目 Problems.
   The path in a card's header uses the titles of the tree as they stand in `translations/en/leetcode-tree.jsonl`.
   Mock interviews: 你说 What you say; 白板 Whiteboard; 白板上新增 New on the whiteboard; 为什么这样说 Why say it this way; 面试官可能接着问 What the interviewer may ask next; 常见失分 Common ways to lose points.
   知识点 Concepts; 延伸 Going further.
   评分点 Scoring points; 参考答案 Reference answer; 核心重构手法 Core Refactorings; 并发模式 Concurrency Patterns.
   Card tags: 面试题 Interview question; 案例 Case study; 讲解 In detail; 模式 Pattern; 写法 How to write it; 架构 Architecture; 读代码说输出 What does it print.
   In every LeetCode card: 一句话 In one sentence; 图解 Picture; 复杂度 Complexity; 易错点 Pitfalls; 追问 Follow-ups; 同模式 Same
   pattern.
3. **No doubled glosses.** 「幂等（idempotent）」 is just "idempotent"; 「首领（leader，负责写入）」 is "leader (takes the
   writes)".
4. **Plain, short English**, American spelling (neighbor, canceled, behavior). Sentence case for titles and headings. Contractions are fine. Prefer verbs. No em dashes where
   a comma or full stop does; no "delve", "leverage", "crucial". Names are noun phrases as short as the Chinese: a title
   has to fit on a map (aim at 40 characters, 60 at most unless the Chinese is long too).
5. **Markup is untouched.** Same `**bold**` spans, lists, tables, `code`, links, HTML tags and attributes, blank lines,
   and line order. Text inside `<summary>`, `<text>`, table cells and bold is translated. A `**label：**` becomes
   `**Label:**`. Use English punctuation, with straight quotes.
6. **Code blocks**: code stays as it is; comments and strings meant for the reader are translated. In drawn diagrams and
   trees translate the words and keep the lines joined: pad or trim spaces so that the boxes still close.
7. **Mermaid labels** are short and in sentence case, with no quotes or brackets that the original does not have.
8. Chinese that is itself the subject (an example sentence, a pun, a name) stays, with its English beside it.
9. 万 is ten thousand, 亿 a hundred million: 3 万 is 30,000; 1.2 亿 is 120 million. Dates: 2026-12-26 or 26 December 2026.
10. 「」 marks emphasis more often than speech: drop it unless something is quoted or named. Split a long Chinese sentence
    into two or three. A gloss the reader no longer needs ("broker, a Kafka server") may go.
11. Cloze marks `{{c1::…}}` stay; only what is inside is translated. So are placeholders inside code, like `<主体类型>`.
12. A fact you think is wrong or out of date is translated as it stands and reported: the Chinese is mended first.
