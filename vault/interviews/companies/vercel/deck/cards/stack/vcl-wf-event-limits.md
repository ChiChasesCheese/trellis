---
id: vcl-wf-event-limits
node: stack.workflow
type: qa
step: 5
---
## Q
一个 workflow run 有几万个事件时会出什么问题？Vercel Workflows 的上限和解法是什么？

## A
**事件怎么数：** 每次状态变化记一个事件。run 本身 3 个（创建、开始、完成或失败）；每个第一次就成功的 step 3 个（`step_created`、`step_started`、`step_completed`）；每次重试至少多 1 个；每个 `sleep()` 2 个；每个 hook 至少 2 个。

**默认 Node.js 运行时的限制：**
- **25,000 个事件 / run：** 到了就以 `MAX_EVENTS_EXCEEDED` 失败，不会自己恢复，必须缩小后重新启动。
- **约 2,000 个事件或 1 GB 实体存储以后重放变慢：** 每次恢复都要重放全部事件，历史越长越慢。
- **重放时长上限 240 秒：** 一次编排尝试（从头重放 workflow 函数）超过它，可能被中止，原因包括内存压力、事件很多、workflow 代码很重。注意受限的是重放，不是整个 run。
- 其他：每个 run 每秒创建事件 200 个（所有并行分支共用）；单个输入或输出最大 50 MB；单个 run 的实体存储共 2 GB；run 时长和 sleep 时长无上限；单个 step 的时长受 Functions 时长限制。

**算一笔账（一个 agent 回合）：** 每轮循环 = 1 个模型调用 step + 1 个工具 step = 2 × 3 = 6 个事件（无重试）。(25,000 − 3) ÷ 6 ≈ 4,166 轮。看似很多，但并行分支多、有重试、或每个 item 一个 step 时很快用完。计费上 25,000 个事件是 25 × $0.02 = $0.50。

**三种解法：**
- **拆子 workflow：** 把独立的工作拆成 child workflow，每个有自己的事件账。
- **批量：** 一个 step 处理多条 item，少写事件。
- **QuickJS 运行时：** 设环境变量 `WORKFLOW_VM=quickjs` 后重新部署。workflow 函数在 QuickJS 沙箱里跑，每处理 1,000 个事件（`WORKFLOW_SNAPSHOT_THRESHOLD` 可调，0 关闭）就保存一次内存快照；恢复时加载快照，只重放之后的事件，所以恢复开销保持平稳，并且不受 25,000 上限限制。需要 `workflow` 5.2.3 以上；只有部署之后新启动的 run 才用；已经因超限失败的 run 不会自己恢复。快照不会加速 step 内部的工作。run 页面在超限、重放超时或超过 20,000 个事件时会出现"Optimize Long Runs"按钮。

```mermaid
flowchart TD
  A["run 事件变多"] --> B{"超过 2000？"}
  B -- "否" --> C["正常"]
  B -- "是" --> D["重放变慢"]
  D --> E["拆子 workflow"]
  D --> F["批量处理 item"]
  D --> G["QuickJS 快照"]
  D -->|"不处理"| H["25000 失败"]
```

**与上限无关的好习惯：** 载荷要小，大文件放对象存储，只传引用；每个 run 的事件数是设计时就该估的量，不是出事后才查。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/workflows/pricing；https://vercel.com/docs/workflows/concepts（2026-12-15 读）

</details>
