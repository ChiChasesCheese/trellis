---
id: vcl-wf-what-is
node: stack.workflow
type: qa
step: 1
---
## Q
Vercel 的 Workflow SDK 和 Vercel Workflows 是什么关系？一次运行由哪几个部件撑起来，四个基本概念各管什么？

## A
**两层：**
- **Workflow SDK：** 开源库（JavaScript / TypeScript），用 `"use workflow"` 和 `"use step"` 两个指令把普通 async 函数变成"持久函数"（durable function，崩溃或部署后能从断点继续的函数）。
- **Vercel Workflows：** 跑这套代码的托管服务。**Vercel Functions** 执行 workflow 和 step 的代码，**Vercel Queues**（持久队列，至少一次投递、带重试）调度每一次执行，**托管持久化**把状态和事件日志存进数据库。

```mermaid
flowchart TD
  A["start() 启动一次 run"] --> B["Queues 投递"]
  B --> C["Functions 执行"]
  C --> D["追加事件日志"]
  D --> E{"还有下一步？"}
  E -- "是" --> B
  E -- "挂起" --> F["不占算力等待"]
  F -->|"sleep 到点或 hook 到达"| B
```

**四个概念：**
- **workflow：** 有状态的编排函数，只负责把 step 串起来，可以跨分钟到数月。
- **step：** 无状态的工作单元，能用完整 Node.js 和 npm，自带重试，结果落日志。
- **sleep：** 暂停指定时长，期间不消耗算力（文档示例是 7 天）。
- **hook：** 等外部事件（用户批准、webhook、第三方回调）；到达时 workflow 自动恢复，不用轮询。

**运行位置与版本：**
- 每个 run 被钉在一个区域（默认是启动它的函数所在区域，也可以在 `start()` 里用 `region` 指定），状态、队列分发和流都留在那里；这只决定数据放哪，不会把代码部署过去。
- 每个 run 默认留在创建它的 deployment 上，新部署不会改变在途 run 的代码（skew protection，版本漂移保护）。

**语言与可移植性：**
- Python 支持是 beta：`vercel-workflow` 包，用 `@wf.workflow` 和 `@wf.step` 装饰器代替指令。
- **World：** Workflow SDK 的可插拔后端，把存储、队列、流放在同一个接口后面。本地跑在 Local World（无需配置）；Vercel 上是托管的实现；也可以用 World 适配器（如 Postgres World）跑在别的基础设施上，同一份代码不变。
- **Python 示例（beta，`requires-python >= 3.12`，依赖 `vercel-workflow`）：**

```python
from datetime import timedelta
from vercel import workflow

wf = workflow.Workflows()

@wf.step
async def generate_draft(*, topic: str):
    return await ai_generate(prompt=f"Write about {topic}")

@wf.workflow
async def refine(*, topic: str):
    draft = await generate_draft(topic=topic)
    await workflow.sleep(timedelta(days=7))    # 等 7 天，不占算力
    return draft

run = await workflow.start(refine, topic="x")  # 只等到 run 创建并入队
```

- 审批用 Pydantic 模型继承 `workflow.BaseHook`，在 workflow 里 `async for e in Approval.wait(token=...)`，应用别处用同一 token 恢复；在 workflow 函数里用 `workflow.now()`、`workflow.random()` 代替系统时钟和默认随机数。

**计费：** 三项——事件（每 1,000 个 $0.02）、写入数据（$0.50/GB）、保留数据（$0.50/GB-月，Pro 按量）；Hobby 含每月 50,000 个事件和 1 GB 写入。另外照常计 Functions 与 Queues 的费用。等待期间不计算力。

**选型：** 多步且每步结果要扛住崩溃和部署、要等分钟到月、要等人或外部事件，用 Workflows；彼此独立、各自要可靠投递的任务用 Queues；按时间触发用 Schedules（定时可以启动 workflow）。

**agent 相关：** `WorkflowAgent`（AI SDK）把 agent 循环放进 workflow，模型调用成为持久 step，标了 `'use step'` 的工具自带重试；eve（Vercel 的开源 agent 框架）在 Vercel 上每个会话就是一个 workflow；Chat SDK 是把一个 agent 接到 Slack、GitHub 等平台的库。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/workflows；https://vercel.com/docs/workflows/concepts；https://vercel.com/docs/workflows/pricing；https://workflow-sdk.dev/docs/getting-started/python；https://vercel.com/blog/making-every-harness-durable（2026-12-15 读）

</details>
