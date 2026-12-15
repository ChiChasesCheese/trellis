---
id: aie-durable-deploy-inflight-runs
node: t04.durable-execution-checkpoint
type: qa
step: 3
tags: [面试]
---
## Q
**Durable execution · 面试里被问：长任务还在跑，你发布了新代码，在途的 run 会怎样？**｜面试 · 必会

## A
**按这个顺序说：**

- **为什么是问题：** durable workflow 恢复靠**重放**：用事件日志里记录的结果，重新执行一遍 workflow 代码来重建状态。重放要求代码和写下这份日志的代码**行为一致**。新代码改了步骤顺序、增删了一步，旧日志就对不上，在途的 run 可能报错或做出错误决定；
- **三种应对：**
  - **把每个 run 固定在创建它的部署上（pinning）：** 新部署只影响此后启动的 run，在途的继续在旧代码上跑。这是 Vercel Workflows 的默认行为，靠 skew protection（版本偏斜保护）；
  - **给 workflow 做版本：** 代码里按版本分支（`if version >= 2`），新旧日志都能重放；改动大时并行保留两个版本；
  - **迁移：** 停掉旧 run，把状态映射成新格式后重新开始，代价最大，只在旧版必须淘汰时用；
- **回滚不会停掉在途 run：** 因为 run 被固定在出问题的那个部署上，回滚只是让**新流量**回到旧版本。如果那个部署上的 step 一直失败，run 会在原部署上不断重试，每次重试都是一次该部署上的函数调用，直到 run 失败或被取消；
- **所以要显式取消：** 在控制台的 workflow 观测页或用 CLI 取消这些 run；
- **删除部署更糟：** 函数不再被调用，但固定在该部署上的 run **永远不会自己完成或失败**，会一直挂着，所以删除之前先取消；
- **查谁还在消耗算力：** 在观测里按部署分组看函数时长，找出"已回滚但还在烧钱"的部署。

```mermaid
flowchart TD
  A["部署 v1，run A 启动"] --> B["部署 v2"]
  B --> C["run A 仍在 v1 上"]
  B --> D["新 run B 在 v2 上"]
  B --> E["v2 有 bug：回滚"]
  E --> F["在途 run 仍在 v2 重试"]
  F --> G["显式取消这些 run"]
  G --> H["再删除 v2 部署"]
```

**面试官可能追问：**
- **"固定部署有什么代价？"** 旧部署要一直保留到最后一个在途 run 结束；长任务（跨天）意味着旧版本同时运行很久，要有清理和查看机制；
- **"bug 在 workflow 逻辑本身，固定在旧部署上不就一直错？"** 对，这时要么取消并重启受影响的 run，要么用版本分支，让修复后的代码能重放旧日志；Workflow SDK 文档里有专门的版本和修复在途 run 的说明；
- **"怎么证明某个 run 正在烧钱？"** 按部署分组的函数时长，加上该部署上还有哪些未完成的 run；
- **"我自己用 Temporal 呢？"** Temporal 用 worker 版本（build id）和 patching API 解决同一件事：旧 run 路由到旧 worker 或用 `patched()` 分支。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Workflow Concepts 文档 vercel.com/docs/workflows/concepts（Skew Protection 一节与 FAQ "What happens to running workflows when I deploy new code?"；2026-12-15 读）；Temporal 的对应机制为概念类比

</details>
