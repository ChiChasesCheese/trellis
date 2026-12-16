---
id: vcl-comp-coderabbit-greptile
node: company.competitors
type: qa
step: 2
---
## Q
CodeRabbit 和 Greptile 各自公开了怎样的代码审查设计？它们的核心做法和 Bugbot、Vercel Agent 有什么不同？

## A
**共同的根本约束：只看 diff 的审查看不到改动牵连的代码，且模型评论会吵。所以两家都靠"补上下文"加"发评论前验证"。数字全是厂商自述，无独立验证。**

**CodeRabbit（上下文工程）：**
- **上下文：** 仓库克隆进沙箱；索引过去的 PR 和关联 issue（Jira、Linear、GitHub、GitLab），理解改动的"为什么"并检查是否满足 issue。
- **代码图：** 每次审查重建依赖图，不漏新依赖；评论里能看到用到的符号定义。
- **自定义：** 按路径的 glob 指令（确定性生效）、导入 Cursor、Copilot 等规则文件、聊天反馈形成的 learnings。
- **去噪：** 40 多个 linter 和 SAST 结果交验证 agent；沙箱里生成脚本验证评论确实改进代码，低价值的被滤掉；实时网页查询补模型过期知识（例：不知道 Go 1.24.1）。
- 页面没有给任何准确率数字。

**Greptile（agentic 循环加知识库）：**
- **v2 的缺陷：** 固定流程（diff、查代码库、查外部、出评论），用不上搜索得来的新信息：改了登录按钮的 `onClick`，它调用的第三个文件永远看不到。
- **v3（2025-11-26）：** 循环运行，有代码库搜索和已学规则两类工具，可递归追踪嵌套调用做多跳推理，也看 git 历史。数据：赞踩比 1.44 到 5.13（+256%），采纳率 34.75% 到 59.24%（+70.5%）；token 约 3 倍，自托管推理成本却低 75%（缓存命中高）。
- **自建指南（2026-10-09）：** 会遇到漏 bug 又不知漏了什么、不懂代码库、贵（每次 $3 到 5，可到 $10 到 20，每 PR 跑 2 到 3 次）、吹毛求疵。对策：**模型反转**（审查用不同于写代码的模型，作者和审查者盲点相似，报告捕获率约 +10%）；agent 定期爬代码库维护 wiki；自主测试（起开发服务器、计算机操作点击）；文件筛选用小模型。
- 评估难：真 bug 少，要建历史 PR 数据集。

| | 核心机制 | 验证方式 | 公开指标 |
|---|---|---|---|
| Bugbot | 8 路并行加投票，后改 agentic | 验证模型；解决率 | 解决率 52% 到 70% 以上 |
| CodeRabbit | 代码图加 issue 历史加 40+ 工具 | 沙箱验证脚本 | 无 |
| Greptile | agentic 循环加 wiki | 沙箱起开发服务器自测 | 赞踩比、采纳率 |
| Vercel Agent | diff 加周围代码加 AGENTS.md | 沙箱跑聚焦测试和类型检查 | 无（只承认可能漏判） |

只有 Bugbot 公开了与"作者是否真的修了"挂钩的结果指标。

<details class="pt" markdown="1"><summary>出处</summary>

https://www.coderabbit.ai/blog/context-engineering-ai-code-reviews；https://www.greptile.com/blog/greptile-v3-agentic-code-review；https://www.greptile.com/blog/how-to-build-a-code-review-agent；https://vercel.com/docs/agent/pr-review（2026-12-15 读）。三家的数字都是厂商自述，没有独立验证。

</details>
