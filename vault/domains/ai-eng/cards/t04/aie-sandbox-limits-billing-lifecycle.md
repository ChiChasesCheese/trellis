---
id: aie-sandbox-limits-billing-lifecycle
node: t04.agent-sandbox-execution-environment.limits
type: qa
step: 2
tags: [实践]
---
## Q
**限额与生命周期 · 为什么按 Active CPU 加配置内存计费，和为什么要尽早 stop**｜实践 · 必会

agent 的沙箱大部分时间在等模型回复或网络。按"沙箱存活的墙钟时间 × 规格"计费合适吗？闲着不用的沙箱要不要关？

## A
**按 Active CPU 加配置内存计费：空闲的沙箱只剩内存费，所以任务完成立即 stop，超时只是兜底。** 根因：agent 大部分时间在等模型、网络或人批准，按墙钟时间乘 vCPU 收费会让你为等待付 CPU 钱。

**两个计费项（Vercel Sandbox Pro 默认区域）：**
- **Active CPU：** 只在代码**真正占用 CPU** 时计，等 LLM 或网络不计，多个 vCPU 忙时相加（$0.128 / vCPU 小时）；
- **Provisioned Memory：** 配置内存 × **运行时长**，不管用没用（$0.0212 / GB 小时，每个 vCPU 配 2 GB，1 分钟起步）。

**算一遍：**

```python
CPU_H, MEM_GB_H = 0.128, 0.0212            # 例：Vercel Pro 费率

def cost(vcpu, hours, cpu_util, mem_gb=None):
    mem_gb = mem_gb or 2 * vcpu            # 每个 vCPU 配 2 GB
    active = vcpu * hours * cpu_util       # Active CPU：只算忙的部分
    return active * CPU_H + mem_gb * hours * MEM_GB_H   # 内存空闲也计

print(round(cost(1, 24, 0.01), 2))     # 1.05   开满一天，CPU 约 1%
print(round(cost(1, 24, 1.00), 2))     # 4.09   开满一天，一直满载
idle_hour = 2 * MEM_GB_H               # 1 vCPU / 2 GB 空闲一小时
print(round(idle_hour, 4))             # 0.0424
print(round(idle_hour * 5 / 60, 4))    # 0.0035  默认 5 分钟超时内的空闲暴露
print(round(cost(4, 0.5, 0.10), 4))    # 0.1104  30 分钟、4 vCPU、10% CPU
print(round(4 * 2 * 0.5 * MEM_GB_H / cost(4, 0.5, 0.10), 2))   # 0.77 内存占 77%
```

结论：
- **空闲只剩内存费：** 1 vCPU / 2 GB 每空闲一小时约 $0.042；
- **忘了关的损失被超时封顶：** 默认 5 分钟，一次空闲暴露约 $0.0035；"整天约 $1"要把超时延长到几小时（会话最长 24 小时），风险在**被延长或反复延长的长会话**；
- **内存是大头：** 30 分钟、4 vCPU、10% CPU 的任务共 $0.1104，内存占 77%。

**生命周期控制清单：**
- 任务完成立即 stop；持久沙箱 stop 时自动快照，不丢文件，只多一点存储费；
- 到期前的生命周期事件（`sandbox.session.expiring`，超时前约一分钟）决定延长还是保存状态；
- 创建入口强制打标签（租户、任务），定时扫描没标签或超最长时长的沙箱，强制停止并告警；
- 规格按任务定，别默认拉满。

```mermaid
flowchart TD
  A["创建"] --> B["运行：<br/>忙才计 CPU"]
  B --> C["等模型 / 网络：<br/>只计内存"]
  C --> B
  B --> D["任务完成：<br/>立即 stop"]
  B --> E["超时兜底"]
  D --> F["自动快照，<br/>下次恢复"]
```

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Pricing and limits vercel.com/docs/sandbox/pricing（Active CPU、Provisioned Memory 的定义与示例表，Pro 的 iad1 费率）、Concepts 页（默认超时 5 分钟）、Lifecycle webhooks 页 vercel.com/docs/sandbox/lifecycle-webhooks（`sandbox.session.expiring`）；均 2026-12-15 读，费率随区域和时间变化。算例由本机用文档费率重算：1 vCPU / 2 GB 一天的 $1.05 与 $4.09 及 $0.1104 与文档示例一致

</details>
