---
id: vcl-wf-event-limits
node: stack.workflow
type: qa
step: 5
---
## Q
一个 workflow run 有几万个事件时会出什么问题？Vercel Workflows 的上限和解法是什么？

## A
**默认运行时每个 run 最多 25,000 个事件，超了失败且不自恢复；约 2,000 个事件后重放变慢；解法：拆子 workflow、批量处理、QuickJS 快照。**

**事件怎么数：** 每次状态变化一个事件。run 本身 3 个（创建、开始、完成或失败）；每个一次成功的 step 3 个（`step_created`、`step_started`、`step_completed`）；每次重试至少多 1 个；每个 `sleep()` 2 个；每个 hook 至少 2 个。

**默认 Node.js 运行时的限制：**
- **25,000 个事件 / run：** 到了以 `MAX_EVENTS_EXCEEDED` 失败，不自恢复，要缩小后重启。
- **约 2,000 个事件或 1 GB 实体存储后重放变慢：** 每次恢复重放全部事件。
- **重放上限 240 秒：** 一次编排尝试（从头重放 workflow 函数）超过可能被中止；受限的是重放，不是整个 run。
- 其他：每个 run 每秒创建 200 个事件（所有并行分支共用）；单个输入或输出最大 50 MB；单 run 实体存储 2 GB；run 和 sleep 时长无上限；单个 step 受 Functions 时长限制。

**算账（agent 回合）：** 每轮 = 1 个模型调用 step + 1 个工具 step = 2 × 3 = 6 个事件（无重试）。(25,000 − 3) ÷ 6 ≈ 4,166 轮；并行分支多、有重试或每个 item 一个 step 时很快用完。25,000 个事件计费 25 × $0.02 = $0.50。

**三种解法：**
- **拆子 workflow：** 独立工作拆成 child workflow，各有事件账。
- **批量：** 一个 step 处理多条 item。
- **QuickJS 运行时：** 设 `WORKFLOW_VM=quickjs` 后重新部署。workflow 函数在 QuickJS 沙箱里跑，每 1,000 个事件（`WORKFLOW_SNAPSHOT_THRESHOLD` 可调，0 关闭）存一次内存快照；恢复加载快照，只重放之后的事件，开销平稳，不受 25,000 上限限制。要 `workflow` 5.2.3 以上；只有部署之后新启动的 run 才用，已因超限失败的不会自恢复；快照不加速 step 内部工作。run 页面在超限、重放超时或超过 20,000 个事件时出现"Optimize Long Runs"按钮。

```mermaid
flowchart TD
  B{"run 事件<br/>超过 2000？"}
  B -- "否" --> C["正常"]
  B -- "是" --> D["重放变慢<br/>满 25000 失败"]
  D --> S["三种解法"]
  S --> E["拆子<br/>workflow"]
  S --> F["批量处理<br/>item"]
  S --> G["QuickJS<br/>快照"]
```

**另外：** 载荷要小，大文件放对象存储、只传引用。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/workflows/pricing；https://vercel.com/docs/workflows/concepts（2026-12-15 读）

</details>
