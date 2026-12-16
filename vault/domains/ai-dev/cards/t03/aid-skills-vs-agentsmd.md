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
**有一组公开的评测（Vercel，2026 年 1 月，针对 Next.js 16 中模型没学过的 API，如 `'use cache'`、`connection()`、`forbidden()`）：**

| 配置 | 通过率 | 相对基线 |
|---|---|---|
| 基线（不给文档） | 53% | — |
| skill，默认行为 | 53% | +0 |
| skill + 在 AGENTS.md 里写明"要用这个 skill" | 79% | +26 |
| AGENTS.md 里放压缩后的文档索引 | **100%** | +47 |

**为什么 skill 默认没用：** 在 56% 的评测用例里，agent **根本没有调用**这个 skill；文档就在手边，它没去读。

**他们的解释（工作假说，没有单独验证）：** 三点。
1. **没有决策点：** 常驻内容不需要 agent 判断"要不要去查"。
2. **持续可用：** AGENTS.md 每一轮都在系统提示里；skill 只有被调用才进来。
3. **没有顺序问题：** skill 引出"先读文档还是先看项目"的排序选择；常驻内容绕开了它。

**措辞很脆弱：** 同一个 skill、同样的文档，指令写法不同，结果不同。
- "你必须调用这个 skill"：agent 先读文档，被文档里的例子带着走，漏了项目里需要的配置改动。例：`'use cache'` 一例中，写对了 `page.tsx`，却漏了必须的 `next.config.ts` 修改。
- "先浏览项目结构，再调用 skill"：先建立对项目的认识，把文档当参考，结果更好。

**代价和局限：**
- **常驻索引每轮占上下文。** 他们把索引从约 40 KB 压到 8 KB（降 80%）仍保持 100%；做法是只放"目录到文件名"的索引，agent 需要时再读具体文件。
- **结果来自一个评测集、一个厂商，模型未公开。** 评测集针对"不在训练数据里的 API"；换成模型已熟悉的 API，这个结论未必成立，评测没有测。
- **skill 没有被否定：** 他们认为 skill 更适合用户明确触发的纵向工作流，如"升级版本"、"迁移到 App Router"；常驻文档适合广泛的横向知识。

**怎么用：** 需要**每个任务都用到**的框架知识 → 放常驻的上下文，保持压缩（索引，不是全文）；**用户明确要求的流程** → skill。无论哪种，**用评测验证**：专门挑模型没学过的 API 写用例，度量"目标知识有没有被用到"。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 博客《AGENTS.md outperforms skills in our agent evals》（Jude Gao，2026-01-27）：四种配置的通过率、56% 未调用、40 KB 压到 8 KB、"工作假说"三点与措辞对比（https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals，2026-12-15 读）。这是单一厂商、单一评测集的结果，模型未公开。

</details>
