---
id: aiq-reference-metrics
node: t05.intrinsic-extrinsic-reference-based-metrics-text
type: qa
step: 2
tags: [面试题, aiei::5.4]
---
## Q
**BLEU / ROUGE / BERTScore · 文本生成指标**｜面试题 · 必会

做翻译、摘要这类文本生成任务，团队常用哪些自动指标？各自的盲区是什么？

## A
**一句话：** 三个指标都拿输出和参考答案比：BLEU 看 n-gram **精确率**（翻译），ROUGE 看 n-gram **召回率**（摘要），BERTScore 在 embedding 空间做软匹配。前两个只看字面，同义改写会被判错。

| 指标 | 问的问题 | 主要用于 |
|---|---|---|
| BLEU | 输出的 n-gram 有多少在参考里 | 翻译 |
| ROUGE | 参考的 n-gram 有多少在输出里 | 摘要 |
| BERTScore | 每个 token 在参考里最像谁 | 通用 |

**BLEU 的算法：** n 取 1 到 4，对各阶 n-gram 精确率 pₙ（n-gram 是连续 n 个词）取几何平均，再乘 brevity penalty：太短的输出会占便宜，所以输出长度 c 比参考 r 短时乘 exp(1 − r/c)。

**算一下：** 输出「the cat sat on the mat」，参考「a feline rested on the rug」。1-gram 命中 2 个（on、the；输出里第二个 the 超过参考里的次数，不重复计）p₁ = 2/6；2-gram 只命中「on the」p₂ = 1/5；3-gram、4-gram 为 0，未平滑的 BLEU = 0。两句话语义几乎一样，分数却是零。

**BERTScore：** 用 BERT 类模型给每个 token 算上下文 embedding，每个输出 token 去参考里找 cosine 相似度最高的 token，汇总成 precision、recall、F1。上例分数会很高。

**Staff 层：**
- 它们都**不测事实性**：把「1889」改成「1887」，字面几乎不变，分数几乎不变。摘要还要另测 faithfulness。
- 参考答案只有一条时，合理的另一种表达被罚。开放式生成（对话、写作）里这些指标和人类判断相关性弱，应改用 LLM judge 或人评。
- 翻译领域的当前做法是学出来的指标（如 COMET，用人类打分训练），它们和人类判断的相关性明显好于 BLEU；BLEU 留着是因为便宜和可与历史结果对比。
- BERTScore 依赖所选 encoder 和是否做 baseline rescaling，分数跨设置不可比；报告时必须写明设置。
