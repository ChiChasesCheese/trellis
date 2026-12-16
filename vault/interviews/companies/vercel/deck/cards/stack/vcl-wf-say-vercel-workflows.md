---
id: vcl-wf-say-vercel-workflows
node: stack.workflow
type: qa
step: 7
---
## Q
面试里被问"你知道 Vercel Workflows 和 Workflow SDK 吗"，怎么答？

## A
**口述顺序：**
1. Workflow SDK 是开源的持久执行库，两个指令 `"use workflow"`（编排）和 `"use step"`（干活）；Vercel Workflows 是托管服务：Functions 执行代码，Queues 调度 step，托管持久化存事件日志。
2. 四个原语：workflow、step、sleep（不占算力地等）、hook（等外部事件，常用于人工审批）。
3. 机制：事件溯源加重放。恢复时 workflow 从头重跑，已完成的 step 用记录的结果，所以 workflow 要确定性、副作用放 step。
4. step 默认重试 3 次（共 4 次尝试），至少一次语义，所以副作用要幂等，用稳定的 `stepId` 当幂等键。
5. 每个 run 钉在一个区域和创建它的 deployment 上；默认运行时 25,000 个事件封顶，QuickJS 运行时用快照去掉上限。
6. 按事件、写入数据、保留数据计费，等待不计算力。
7. 有 Python beta（`vercel-workflow`，装饰器写法）和 `WorkflowAgent`，把 agent 循环放进 workflow。

**追问与一句话回答：**
- **和 Temporal 比？** 思路同源（事件日志加重放加确定性），区别是 Vercel 把它做成函数和队列上的指令式写法，不用单独运维集群。
- **公开资料没说的：** Vercel Agent 自己是否用 Workflows、用的事件规模。只能说 eve 和 `WorkflowAgent` 是它推荐的 agent 做法，不能说 Agent 团队的实现。
- **什么时候不用？** 单次请求内就能完成、不需要等待或恢复的任务；独立任务用 Queues 更轻。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/workflows；https://vercel.com/docs/workflows/concepts（2026-12-15 读）

</details>
