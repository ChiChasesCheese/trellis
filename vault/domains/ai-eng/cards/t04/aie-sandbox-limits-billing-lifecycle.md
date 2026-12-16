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
**agent 负载的形状：** 一次任务里，CPU 真正忙的时间很短（跑一下测试、解析一个文件），大部分时间沙箱在等：等模型返回下一步、等网络、等人批准。

**两个计费项（以 Vercel Sandbox 的 Pro 默认区域为例）：**
- **Active CPU：** 只在代码**真正占用 CPU** 时计，等待 LLM 或网络的时间不计，多个 vCPU 的忙时间相加（$0.128 / vCPU 小时）；
- **Provisioned Memory：** 配置的内存 × **运行时长**，不管用没用，包括空闲（$0.0212 / GB 小时，每个 vCPU 配 2 GB，1 分钟起步）。

**用代码算一遍：** 先看最坏的"一直开着"，再看真实的有超时保护的情形。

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

结论要说准：
- **空闲的沙箱只剩内存费：** 1 vCPU / 2 GB 每空闲一小时约 $0.042；
- **忘了关的损失被超时封顶：** 默认超时 5 分钟，一次空闲暴露只有约 $0.0035；要出现"整天约 $1"的情形，必须把超时延长到几小时（会话最长可到 24 小时）。所以风险在**延长了超时的长会话**，和被反复延长的会话上；
- **内存是大头：** 30 分钟、4 vCPU、10% CPU 的任务共 $0.1104，其中内存占 77%。Active CPU 的好处是：按墙钟时间乘 vCPU 收费会让你为等待付 CPU 钱，Active CPU 让成本跟着实际算力走，内存费覆盖"占着不放"；

**生命周期控制清单：**
- 任务完成立即 stop；持久沙箱 stop 时自动快照，关掉不丢文件，只多一点快照存储费；
- 超时当兜底，不是常规路径；到期前的生命周期事件（`sandbox.session.expiring`，超时前约一分钟）决定是延长还是保存状态；
- 创建入口强制打标签（租户、任务），定时扫描没有标签或超过最长时长的沙箱，强制停止并告警；
- 按租户累计用量设预算，超过拒绝新建；规格按任务定，别默认拉满，内存按配置量计。

```mermaid
flowchart TD
  A["创建"] --> B["运行：忙才计 CPU"]
  B --> C["等模型 / 网络：只计内存"]
  C --> B
  B --> D["任务完成：立即 stop"]
  B --> E["超时兜底"]
  D --> F["自动快照，下次恢复"]
```

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Pricing and limits vercel.com/docs/sandbox/pricing（Active CPU、Provisioned Memory 的定义与示例表，Pro 的 iad1 费率）、Concepts 页（默认超时 5 分钟）、Lifecycle webhooks 页 vercel.com/docs/sandbox/lifecycle-webhooks（`sandbox.session.expiring`）；均 2026-12-15 读，费率随区域和时间变化。算例由本机用文档费率重算：1 vCPU / 2 GB 一天的 $1.05 与 $4.09 及 $0.1104 与文档示例一致

</details>
