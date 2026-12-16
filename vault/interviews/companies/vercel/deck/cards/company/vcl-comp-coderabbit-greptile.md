---
id: vcl-comp-coderabbit-greptile
node: company.competitors
type: qa
step: 2
---
## Q
CodeRabbit 和 Greptile 各自公开了怎样的代码审查设计？它们的核心做法和 Bugbot、Vercel Agent 有什么不同？

## A
**CodeRabbit（上下文工程，厂商博文）：**
- 把仓库克隆进沙箱；索引过去的 PR（标题、描述、涉及的提交范围）和关联的 issue（Jira、Linear、GitHub、GitLab），去理解改动的"为什么"，并检查 PR 是否满足 issue 里的要求。
- **代码图：** 每次触发审查都重建依赖图，确保不漏新依赖；分析代码符号（如类型）的定义来补充上下文，评论里能看到用到的定义。
- **自定义指令：** 按路径的过滤和指令（glob 匹配，确定性生效）、导入 Cursor、Copilot 等已有的编码 agent 规则文件、在聊天里给反馈的"learnings"。
- 打包 40 多个 linter 和 SAST 工具，结果交给验证 agent 去噪；实时网页查询补模型过期的知识（例子：模型不知道 Go 1.24.1）。
- **验证脚本：** 在沙箱里生成脚本验证评论确实会改进代码库，低价值的被过滤。
- 自述目标：代码和上下文 1:1 的比例，保持高信噪比。**这些是厂商自己的主张，页面没有给任何准确率数字。**

**Greptile（agentic 循环加知识库，厂商博文）：**
- v2 是固定流程图（给 diff，查代码库，查外部上下文，出评论），缺陷是不能利用搜索得到的新信息：例子里改了登录按钮的 `onClick`，它调用了第三个文件里的函数，流程图永远看不到那个文件。
- **v3（2025-11-26）：** 让系统在循环里运行，有代码库搜索和已学规则两类工具，调用 LLM 和工具的次数上限很高，可以递归追踪嵌套调用做多跳推理；也看 git 历史。他们的数据：赞踩比 1.44 到 5.13（+256%），每 1 万条评论的点赞数 109 到 183（+68%），采纳率 34.75% 到 59.24%（+70.5%）；token 用量约是 v2 的 3 倍，自托管客户推理成本却低 75%，因为缓存命中率极高。这些是 Greptile 自己的统计。核对：5.13 ÷ 1.44 ≈ 3.56，所以涨幅 256%。
- **自建指南（2026-10-09）：** 基础做法是沙箱里跑 agent，收 GitHub webhook；会遇到：漏 bug 又不知道漏了什么、不懂代码库、贵（每次运行 $3 到 5，可到 $10 到 20，每个 PR 跑 2 到 3 次）、吹毛求疵、每次运行都报新 bug。对策：优化提示词；**模型反转**（用与写代码不同的模型来审查，作者和审查者盲点相似，他们报告捕获率约提高 10%）；代码库索引（agent 定期爬代码库维护 wiki，跟踪回滚和事故）；自主测试（装依赖、起开发服务器、用计算机操作点击）；子任务用小模型（文件读取多数不相关，用便宜模型筛）。
- 也强调评估难：真 bug 很少，没有一家公司的 PR 量够迭代，要建历史 PR 数据集爬坡。

**和 Bugbot、Vercel Agent 的对照：**

| | 核心机制 | 验证方式 | 公开的指标 |
|---|---|---|---|
| Bugbot | 8 路并行加投票，后改 agentic | 验证模型；解决率 | 解决率 52% 到 70% 以上 |
| CodeRabbit | 代码图加 issue 和历史加 40+ 工具 | 沙箱验证脚本 | 无 |
| Greptile | agentic 循环加 wiki | 自主测试（沙箱里起开发服务器） | 赞踩比、采纳率 |
| Vercel Agent | diff 加周围代码加 AGENTS.md | 沙箱里跑聚焦测试和类型检查 | 无（只承认可能漏判） |

**共同点：** 都在"发评论之前验证"这一步下功夫；只有 Bugbot 公开了与"作者是否真的修了"挂钩的结果指标。

<details class="pt" markdown="1"><summary>出处</summary>

https://www.coderabbit.ai/blog/context-engineering-ai-code-reviews；https://www.greptile.com/blog/greptile-v3-agentic-code-review；https://www.greptile.com/blog/how-to-build-a-code-review-agent；https://vercel.com/docs/agent/pr-review（2026-12-15 读）。三家的数字都是厂商自述，没有独立验证。

</details>
