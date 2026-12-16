---
id: aie-trials-at-scale
node: t05.regression-tests-ci-gate
type: qa
step: 3
tags: [实践]
---
## Q
**一千次 agent trial 怎么安全又便宜地跑**｜实践 · 必会

回归集有 4 个任务、4 个 variant、每个跑 5 次。每次 trial（一个 variant 在一个任务上的一次尝试）都让 agent 在容器里执行命令。怎么跑才快、不互相污染、不泄露密钥？跑完怎么分析上百份 trace？

## A
**每次 trial 一个全新隔离环境、并发设上限、模型走统一网关、密钥不进 agent 环境，trace 持久存储后用并行 reader 加 coordinator 分析，最后人核对关键结论。** 规模：4 × 4 × 5 = **80 次 trial**，10 并发就是 8 轮；到一千次时慢的不是评分，而是每次 trial 里 agent 一步步等模型。

1. **全新隔离环境，起点一致：** 从同一环境镜像或快照启动，trial 之间不共享文件，否则上一次留下的文件会改变下一次起点，pass^k（k 次全部成功的概率）的"相互独立"假设就不成立；构建好的环境镜像要缓存；
2. **并发设上限：** 由沙箱配额、模型速率限制和预算定。Vercel Sandbox 并发 trial 数 Hobby 最多 10，Pro 可调到 10,000，每个 trial 会话上限 45 分钟。用信号量：

```python
import asyncio

async def run_all(trials, run_one, cap=10):
    sem = asyncio.Semaphore(cap)
    async def guarded(t):
        async with sem:
            return await run_one(t)
    return await asyncio.gather(*(guarded(t) for t in trials))
```

3. **模型调用走统一网关：** 一个 key、一个预算、各 variant 花费汇总在一处，才算得出每次成功的成本；也能在 429 时统一重试、预算耗尽时整批停止；
4. **密钥不放进 agent 能读的环境：** 演示里用环境变量传令牌只为简单；更稳妥是令牌短期有效、出口防火墙只放行必要域名（如模型网关），或由网络层给外发请求附加凭据（credentials brokering），环境里根本没有密钥；
5. **trace（一次 trial 的完整记录）持久存储再分析：** 分析期间放共享挂载盘（Vercel Drives），长期存对象存储（Vercel Blob）；每次 trial 写出配置、结果、trajectory（agent 看到、说过、做过的全部）、verifier 逐项分数、产出文件。80 份靠人读太慢：**多个便宜快速的 reader 模型并行读 trace 写摘要**（文中最多 40 个），更强的 coordinator 汇总、必要时让 reader 补读，最后写报告；一份 `analysis.md` 告诉 coordinator 要找什么，换一批 run 可复用；
6. **最后一步仍是人：** reader 会漏会错，把报告的主要结论回到原始 trace 核对，再决定改什么。

```mermaid
flowchart TD
  A["80 次 trial 并发"] --> B["trace 存持久存储"]
  B --> C["多个 reader 并行读"]
  C --> D["coordinator 汇总"]
  D --> E["补读 / 出报告"]
  E --> F["人工确认关键失败"]
```

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 博客《Agents are users, so your software needs evals》（vercel.com/blog/agent-evals，2026-12-15 读：Step 4 并发与缓存、AI Gateway 统一 key 与预算、令牌与防火墙、Step 5 reader 与 coordinator、80 次 trial 的算式）；示例组件为该文的 Harbor、Vercel Sandbox、AI Gateway、Blob，同类产品可替换

</details>
