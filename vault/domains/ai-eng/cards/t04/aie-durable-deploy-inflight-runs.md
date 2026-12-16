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
**在途 run 默认固定在创建它的部署上，新部署只影响此后启动的 run；因为 durable workflow 靠重放恢复，代码必须和写日志时行为一致。** 按这个顺序说：

- **为什么是问题：** 恢复是用事件日志里记录的结果重新执行 workflow 代码来重建状态。新代码改了步骤顺序、增删一步，旧日志就对不上，在途 run 可能报错或做出错误决定。
- **三种应对：**
  - **固定部署（pinning）：** Vercel Workflows 的默认，靠 skew protection（版本偏斜保护）。
  - **workflow 版本化：** 代码里按版本分支（`if version >= 2`），新旧日志都能重放；改动大时并行保留两版。
  - **迁移：** 停旧 run，把状态映射成新格式重开；代价最大，只在旧版必须淘汰时用。
- **回滚不会停在途 run：** run 固定在出问题的部署上，回滚只让**新流量**回旧版。那个部署上的 step 一直失败，run 就在原部署上不断重试，每次都是一次函数调用，直到失败或被取消，所以要在控制台观测页或 CLI 显式取消。
- **删除部署更糟：** 函数不再被调用，固定在它上面的 run **永远不会自己完成或失败**，一直挂着；先取消再删。
- **查谁在烧钱：** 观测里按部署分组看函数时长，找出"已回滚但还在跑"的部署。

```mermaid
flowchart TD
  A["部署 v1，run A 启动"] --> B["部署 v2"]
  B --> C["run A<br/>仍在 v1 上"]
  B --> D["新 run B<br/>在 v2 上"]
  B --> E["v2 有 bug：<br/>回滚"]
  E --> F["在途 run 仍在 v2 重试"]
  F --> G["显式取消这些 run"]
  G --> H["再删除 v2 部署"]
```

**面试官可能追问：**
- **"固定部署的代价？"** 旧部署要保留到最后一个在途 run 结束；跨天任务意味着旧版本并存很久，要有清理和查看机制。
- **"bug 在 workflow 逻辑本身，固定在旧部署不就一直错？"** 对：取消并重启受影响的 run，或用版本分支让修复后的代码能重放旧日志（Workflow SDK 文档有专门说明）。
- **"怎么证明某个 run 在烧钱？"** 按部署分组的函数时长，加该部署上未完成的 run。
- **"用 Temporal 呢？"** worker 版本（build id）加 patching API：旧 run 路由到旧 worker，或用 `patched()` 分支。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Workflow Concepts 文档 vercel.com/docs/workflows/concepts（Skew Protection 一节与 FAQ "What happens to running workflows when I deploy new code?"；2026-12-15 读）；Temporal 的对应机制为概念类比

</details>
