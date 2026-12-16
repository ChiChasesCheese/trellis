---
id: vcl-sbx-limits-pricing
node: stack.sandbox
type: qa
step: 3
---
## Q
Vercel Sandbox 对单个沙箱、对整个团队分别有什么限制？按什么计费，怎么估一次任务的成本？

## A
**单个沙箱：**
- vCPU 上限：Hobby 4、Pro 8、Enterprise 32；每个 vCPU 配 2 GB 内存（所以 8 / 16 / 64 GB）；可选 1 个或 2 到 32 的偶数个，默认 2。
- 64 GB 临时盘；最多开 15 个端口；最多挂 4 个 drive。
- 默认超时 5 分钟，可延长；最长 session：Hobby 45 分钟，Pro 与 Enterprise 24 小时。

**团队级：**
- **并发：** Hobby 10，Pro 与 Enterprise 10,000。
- **创建速率按 vCPU 算，且随持续使用爬升：** Pro 初始 150 vCPU/分钟，之后每分钟加 500，上限 5,000；停止创建 10 分钟后回到初始值。150 vCPU/分钟可创建 8 vCPU 的 sandbox 约 18 个（150 ÷ 8 = 18.75）；爬满需要约 10 分钟（(5,000 − 150) ÷ 500 ≈ 9.7）。Hobby 是 20 到 40 vCPU/分钟。这样突发流量能被吸收，新账号又不能一下子冲垮整机队。
- 控制面（运行命令、读文件）有按分钟的固定配额：Hobby 1,000、Pro 10,000、Enterprise 100,000 次/分钟；删除 sandbox、快照、drive 每团队每秒 20 次。

**计费：**
- **Active CPU：** $0.128/小时，只计 CPU 真正忙的时间，等 LLM、网络、数据库的时间不计。
- **Provisioned Memory：** $0.0212/GB-小时，按分配量乘运行时长，空闲也计，最小计费粒度 1 分钟。
- **创建：** $0.60/百万次；**快照存储：** $0.08/GB-月；**Drive 存储：** $0.05/GB-月。
- **网络：** 出站数据和暴露端口的双向流量计费；下载（拉包、克隆）免费。
- Pro 的用量先抵 $20/月额度；Hobby 超额后停止创建，不会扣费；试用期超额返回 HTTP 402。

**算一笔账（1 vCPU、2 GB，iad1，一整天）：**
- 空闲（CPU 约 1%）：CPU = 1 × 24 × 1% × 0.128 = $0.031；内存 = 2 × 24 × 0.0212 = $1.018；合计约 $1.05。
- 一直忙：CPU = 24 × 0.128 = $3.07；加内存 $1.02 = $4.09。
- 停掉：$0。
- 结论：agent 大部分时间在等，内存是主要成本，所以做完就 `stop()`。

**一次 AI 代码验证（2 vCPU、4 GB、5 分钟、CPU 利用率 10%）：** CPU = 2 × (5/60) × 10% × 0.128 = $0.0021；内存 = 4 × (5/60) × 0.0212 = $0.0071；合计 $0.0092。一千次验证约 $9.2。

**为什么这种计费适合 agent：** 沙箱里的进程大多在等模型和网络。按墙钟时间计 CPU 会让你为等待付费；Active CPU 加内存按分配计，更贴近实际消耗。

```mermaid
flowchart TD
  A["要创建 sandbox"] --> B{"并发已满？"}
  B -- "是" --> X["拒绝"]
  B -- "否" --> C{"vCPU 速率够？"}
  C -- "否" --> Y["限速等待"]
  C -- "是" --> D["创建"]
  D --> E["计 Active CPU 和内存"]
```

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox/pricing；https://vercel.com/docs/sandbox（2026-12-15 读）

</details>
