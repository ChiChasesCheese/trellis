---
id: aid-skills-vs-agentsmd
node: t03.skills-slash-commands
type: qa
step: 5
tags: [考点]
---
## Q
**skill 与常驻的 AGENTS.md：哪个更能让 agent 用上它没学过的框架知识**｜考点 · 必会

一个框架发布了新版本，里面有模型训练数据里没有的 API。要让 coding agent 写出正确代码，应该做成 skill，还是写进常驻的 AGENTS.md？有数据吗？

## A
**结论。** 常驻在 AGENTS.md 里的压缩文档索引比 skill 更能让 agent 用上没学过的 API：agent 并不总会去拉 skill。公开评测（Vercel，2026 年 1 月，Next.js 16 中模型没学过的 API，如 `'use cache'`、`connection()`、`forbidden()`）：

| 配置 | 通过率 | 相对基线 |
|---|---|---|
| 基线（不给文档） | 53% | — |
| skill，默认行为 | 53% | +0 |
| skill + AGENTS.md 写明"要用这个 skill" | 79% | +26 |
| AGENTS.md 里放压缩后的文档索引 | **100%** | +47 |

- **skill 为何没用。** 56% 的用例里 agent 根本没调用它，文档就在手边也没读。
- **他们的解释（工作假说，没单独验证）。** 没有决策点（常驻内容不需判断"要不要查"）；持续可用（AGENTS.md 每轮都在系统提示里，skill 被调用才进来）；没有顺序问题（skill 引出"先读文档还是先看项目"的选择）。
- **措辞很脆弱。** "你必须调用这个 skill"：agent 先读文档被例子带着走，`'use cache'` 一例写对了 `page.tsx` 却漏了必须的 `next.config.ts` 修改。"先浏览项目结构，再调用 skill"：先认识项目，把文档当参考，结果更好。
- **代价。** 常驻索引每轮占上下文；他们把索引从约 40 KB 压到 8 KB（降 80%）仍保持 100%，做法是只放"目录到文件名"，需要时再读具体文件。
- **局限。** 一个评测集、一个厂商、模型未公开，针对"不在训练数据里的 API"；换成模型熟悉的 API 未必成立，评测没测。
- **skill 没被否定。** 他们认为 skill 适合用户明确触发的纵向工作流（"升级版本"、"迁移到 App Router"），常驻文档适合广泛的横向知识。
- **怎么用。** 每个任务都要用的框架知识放常驻上下文并保持压缩（索引不是全文）；用户明确要求的流程做 skill；无论哪种都用评测验证：专挑模型没学过的 API 写用例，度量目标知识有没有被用到。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 博客《AGENTS.md outperforms skills in our agent evals》（Jude Gao，2026-01-27）：四种配置的通过率、56% 未调用、40 KB 压到 8 KB、"工作假说"三点与措辞对比（https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals，2026-12-15 读）。这是单一厂商、单一评测集的结果，模型未公开。

</details>
