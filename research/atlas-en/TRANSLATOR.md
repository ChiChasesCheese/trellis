# Translating the Atlas into English

Reader: a software engineer who reads no Chinese and studies from these cards. The English must read as if it had been
written in English, and must say exactly what the Chinese says. Decision: ADR 0021. Tool: `scripts/atlas_english.py`.

## The work

`DIR/<domain>-<n>.zh.md` holds texts under marks: `=== <id>` opens one, `--- t|s|q|a` starts a field (title, summary,
question, answer). For each write `DIR/<domain>-<n>.en.md` with the same marks in the same order, the English under each.
Write it yourself, text by text: no script, no translation service, no agents of your own. A field empty in Chinese stays
empty. After each file run

    uv run python scripts/atlas_english.py check DIR/<domain>-<n>.en.md

and mend what it lists (it finds lost code, numbers, tags, leftover Chinese; it cannot find a wrong meaning). If it is
wrong about something, leave it and say so in your report. Do not run `import`. If an `.en.md` already exists and passes,
skip it.

## Rules

1. **Meaning first.** Translate the claim, not the words. Keep every condition, number, unit, negation and degree of
   certainty. If the Chinese is unclear or looks wrong, translate what it says and list the id in your report.
2. **The field's own terms.** 幂等 idempotent; 首领 leader; 跟随者 follower; 副本 replica; 分区 partition; 偏移量 / 位点 offset;
   消费者群组 consumer group; 再均衡 rebalance; 延迟 latency (滞后 lag); 吞吐量 throughput; 水平扩展 scale out; 限流 rate
   limiting; 降级 graceful degradation; 削峰 absorb bursts; 对账 reconciliation; 灰度发布 canary release; 兜底 fallback;
   口述 say it aloud; 追问 follow-up; 考点 what is being tested; 一句话 in one sentence; 误区 misconception; 八股 stock
   questions; 叶子 leaf. One Chinese term, one English term within a subject.
   Kafka: 不彻底的首领选举 unclean leader election; 压实 / 压缩日志 compacted (not compressed) log; 非同步分区 under-replicated
   partition; 延展集群 stretch cluster; 数据池 sink; 可重试 retriable.
3. **No doubled glosses.** 「幂等（idempotent）」 is just "idempotent"; 「首领（leader，负责写入）」 is "leader (takes the
   writes)".
4. **Plain, short English.** Sentence case for titles and headings. Contractions are fine. Prefer verbs. No em dashes where
   a comma or full stop does; no "delve", "leverage", "crucial". Names are noun phrases as short as the Chinese: a title
   has to fit on a map (aim at 40 characters, 60 at most unless the Chinese is long too).
5. **Markup is untouched.** Same `**bold**` spans, lists, tables, `code`, links, HTML tags and attributes, blank lines,
   and line order. Text inside `<summary>`, `<text>`, table cells and bold is translated. A `**label：**` becomes
   `**Label:**`. Use English punctuation, with straight quotes.
6. **Code blocks**: code stays as it is; comments and strings meant for the reader are translated. In drawn diagrams and
   trees translate the words and keep the lines joined: pad or trim spaces so that the boxes still close.
7. **SVG `<text>`** has room for about as many Latin letters as twice its Chinese characters: use the shortest wording.
8. Chinese that is itself the subject (an example sentence, a pun, a name) stays, with its English beside it.
9. 万 is ten thousand, 亿 a hundred million: 3 万 is 30,000; 1.2 亿 is 120 million. Dates: 2026-12-26 or 26 December 2026.
10. 「」 marks emphasis more often than speech: drop it unless something is quoted or named. Split a long Chinese sentence
    into two or three. A gloss the reader no longer needs ("broker, a Kafka server") may go.
11. Cloze marks `{{c1::…}}` stay; only what is inside is translated. So are placeholders inside code, like `<主体类型>`.
12. A fact you think is wrong or out of date is translated as it stands and reported: the Chinese is mended first.
