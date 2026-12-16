# Vercel · Software Engineer, Vercel Agent —— 从这里开始

Vercel 卖网站和 agent 的托管与运行环境（部署、函数、沙箱、模型网关、可观测性），并把这些能力做成一个会自己干活的助手：Vercel Agent。你申请的是做这个助手的工程师：让它在告警后自己查日志和指标找原因、读构建日志修构建失败、审查 PR、在 Slack、控制台、命令行里回答关于线上应用的问题。工作靠三样东西撑着：可以崩溃重来的长流程（durable execution）、隔离的沙箱里跑代码、一套教 agent 认识 Vercel 平台的 skill。

**岗位**：Software Engineer, Vercel Agent。**地点**：纽约，混合办公，每周 3 天到办公室。
**要求写得最重的**：TypeScript；Python 经验"也合适"。你用 Python 练习，现场能不能用 Python 要问招聘官。
**面试流程**：Agent 团队的流程没有公开。能确定的只有一部分，见 [02-面试流程.md](02-面试流程.md)。
**这一周的目标**：先备好，再约招聘官的探索性电话；电话前读完 01，问完 02 里的问题。

## 岗位核心（先看这一节）

难点不在调用模型，而在让一个会犯错的模型在生产里可信。拆开是五个硬约束，每个逼出一块设计；系统设计题把这五条各过一遍，骨架就有了。

| 约束 | 逼出的设计 |
|---|---|
| 模型的输出不可信 | 结论指向证据；schema 校验；读到的内容只当数据；用 eval 量质量 |
| 任务比进程活得久 | 持久执行：事件日志加重放；副作用幂等；等待不占计算 |
| 动作有破坏力 | 代码进 Sandbox；默认只读，写操作走计划、批准、短期令牌 |
| 上下文有限且贵 | 先缩小范围再推理；工具输出截断、脱敏；成本和步数上限 |
| 信任来自有用且可控 | 精确率优先，没把握说"没有结论"；流式展示证据；在用户所在处工作 |

六张卡把这五条讲透，排在 `0 Vercel` 最前面：
- [一句话和一张图](deck/cards/core/vcl-core-one-line.md)
- [五个硬约束和它们逼出的设计](deck/cards/core/vcl-core-constraints.md)
- [一次调查从告警到止血](deck/cards/core/vcl-core-investigation.md)
- [一次代码审查从 PR 到评论](deck/cards/core/vcl-core-code-review.md)
- [面试四类题各考什么](deck/cards/core/vcl-core-rounds.md)
- [最常被追问的五个取舍](deck/cards/core/vcl-core-tradeoffs.md)

## 一周计划（每天 4 小时以上）

| 天 | 做什么 | 练习题 | 卡片 |
|---|---|---|---|
| 1 | 读 [01-公司与产品.md](01-公司与产品.md)；读 [02-面试流程.md](02-面试流程.md)；做第一道 | [04 限流器](practice/04_rate_limiter/problem.md) 第一遍 Part 1–2，30 分钟 | 公司、岗位描述 |
| 2 | 补 04 的 Part 3–4；做 01 | [01 Agent 循环](practice/01_agent_loop/problem.md) 第一遍 | Agent 产品、权限 |
| 3 | 做 02；回头对 04、01 的追问表 | [02 并发扇出](practice/02_fan_out/problem.md) 第一遍 | 工具循环、AI SDK |
| 4 | 做 05；读 [03-技术轮.md](03-技术轮.md) 的系统设计一节 | [05 可持久化执行器](practice/05_durable_runner/problem.md) 第一遍 | Workflow、Sandbox |
| 5 | 做 07、08 | [07 依赖图](practice/07_dag_runner/problem.md)、[08 上下文预算](practice/08_context_budget/problem.md) 第一遍 | 上下文、评测 |
| 6 | 做 06、03；完整模拟一小时：给自己出一道系统设计 | [06 结构化输出](practice/06_structured_output/problem.md)、[03 流式解析](practice/03_stream_parser/problem.md) 第一遍 | 平台、部署、事故排查 |
| 7 | 不看参考解重做 04、01、05；练反问；约电话 | 同左，限时内全绿 | 把薄弱的卡片再过一遍 |

- 第一遍只做 Part 1–2，剩下的 Part 3–4 对应追问，第二遍补。命令和每题的坑见 [04-练习题.md](04-练习题.md)。
- 每天的编码练习后，用 20 分钟把该题"面试官会追问"表出声讲一遍。
- 第 4 到 6 天各留 30 分钟，回答 [03-技术轮.md](03-技术轮.md) 里的系统设计题，先给整体方案，再深入。

## 地图

| 想做什么 | 去哪 |
|---|---|
| 一次读完公司、产品和它的构件 | [01-公司与产品.md](01-公司与产品.md) |
| 每一轮考什么、证据多强、问招聘官什么 | [02-面试流程.md](02-面试流程.md) |
| 编码、系统设计、产品感、深挖各怎么打 | [03-技术轮.md](03-技术轮.md) |
| 八道可运行的 Python 练习题 | [04-练习题.md](04-练习题.md)、[practice 文件夹](practice/) |

## Anki 牌组

冲刺卡组是 **`0 Vercel`**，排在 Anki 卡组列表最上面，每天不限新卡数，复习穿插在新卡中间。卡片还留在各自的领域里，这个卡组只是按顺序借用它们，面试结束后放回原处。

| 顺序 | 分区 | 对应的练习与页面 |
|---|---|---|
| 01–03 | Vercel：公司、产品与岗位；构建 agent 的积木；平台 | 读 01、02 页之前和之后各刷一遍 |
| 04–05 | 大模型调用的基础；agent 循环、工具与上下文 | 练习 01 |
| 06 | Python 现场编码 | 练习 02–08 |
| 07–08 | 持久执行与工作流；沙箱与隔离 | 练习 05 |
| 09–11 | 生产事故排查；构建、部署与 Web 运行时；代码审查 agent | 03 页的系统设计一节 |
| 12 | 评测、护栏、检索与可观测性 | 练习 06、08 |
| 13 | AI 交互界面与产品感 | 03 页的产品感一节 |
| 14 | Agent 系统设计题 | 03 页的系统设计一节 |

每个分区里带"say"或"面试里被问"的卡，是要说出声的答案。

## 自我介绍、故障故事和电话后要记的事

**60 秒自我介绍（英文，电话开头用）：**

> I'm a backend engineer at PayPal on Braintree's payments data. I built the American Express settlement and fee pipeline from a stub, tens of millions of transactions a year, and I own it end to end, including on-call: I built its tracing and observability on Sentry and Datadog and I run the root-cause investigations. I also led a cutover of 13.7 million rows to a new data source at better than 99.9% field-level parity, which is mostly a story about idempotency, unknown outcomes and reconciliation. Outside work I build AI products: an iOS app on OpenAI, a Next.js app on Vercel, and a study system where agents write content and an independent agent verifies it before I accept it. The Vercel Agent is the job I do on call, made into a product: investigate with evidence, act only with scoped permission, and survive a crash halfway through. That's why I applied.

**一个亲手排查过的问题（项目深挖用）：** 净结算切换，1,370 万行从旧数据源迁到新数据源。
- **情况：** 新旧两边要逐字段一致，差一点就是错账。
- **怎么查：** 先按字段统计不一致的行数，把差异按"哪个字段、什么取值"分组。每组提一个假设（精度、时区、空值、枚举映射），用一条查询证实或排除，一次只改一个地方。
- **结果：** 字段级一致率超过 99.9%。剩下的差异逐条说明原因，留作对账记录，没有被悄悄抹平。
- **和这个岗位的关系：** 这就是排查 agent 要做的事：竞争假设，每个配一条最便宜的区分查询，结论带证据。

**电话后要记的事：** 先按下面的默认情况准备，打完电话按对方说的改这一行。
- 招聘官电话，然后一轮技术电话（小型有状态工具的现场编码），然后 4–5 轮现场面（编码、系统设计、项目深挖、价值观）。
- 编码语言先按 Python 准备，现场要求 TypeScript 再切过去。
