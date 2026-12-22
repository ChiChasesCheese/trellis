---
id: aie-link-is-not-support
node: t03.rag-faithfulness-answer-relevance
type: qa
step: 3
tags: [考点]
---
## Q
**RAG 生成端评测 · 引文存在不等于有据**｜考点 · 必会

一个接在 Slack 上、会查旧 session 的 agent 写了一份总结。每条引文都用代码验过：引用的原文一字不差地在被引的 session 里。这样还可能错在哪？

## A
**一句话：** 引文是真的，不代表它支持这句结论。引用要过三关，代码只能查第一关。

| 关 | 问什么 | 谁来查 |
|---|---|---|
| 存在 | 被引的原文在来源里吗 | 代码，字符串匹配 |
| 相关 | 这段话讲的是同一件事吗 | 代码加 judge |
| 支持 | 这段话能推出这句结论吗 | 校准过的 AI judge 或人 |

常见的错：来源只说两件事同时出现，结论写成"因为"；来源讲的是另一个版本；来源说"可能"，结论写成"是"。

**数字（都是预印本，测的是公开网页上的 deep research，不是内部 session）：**
- PwC 团队测 14 个模型：闭源模型的链接有效率都在 94% 以上，事实核查得分却只有 39% 到 77%；开源最低 24%。
- SourceCheckup（医学问答）：GPT-4o 带 web search，约 30% 的陈述没有来源支持，整条回答完全被支持的只有 55%。
- 引用可能是事后补的：一篇论文估计，最多 57% 的引用并没有真正被模型依赖。

**做法：** 逐句过三关。代码先确认原文存在；再由 AI judge 或人判断是否支持（judge 的做法见 faithfulness 那张卡）；不受支持的句子删掉，或标成推测。

**反方：** 各研究差得很远：DeepTRACE 里各系统的 citation accuracy 从 31% 到 79%。judge 也会错：它和人工标注的相关系数只有 0.62（事实支持这一项），所以要抽样对人。

<details class="pt" markdown="1"><summary>出处</summary>

- https://arxiv.org/html/2605.06635 （PwC，14 个模型的 deep research 报告）
- https://pmc.ncbi.nlm.nih.gov/articles/PMC12003634/ （SourceCheckup）
- https://arxiv.org/html/2509.04499v1 （DeepTRACE）
- https://arxiv.org/abs/2412.18004 （引用的 faithfulness，事后补引）
- https://platform.claude.com/docs/en/build-with-claude/citations

</details>
