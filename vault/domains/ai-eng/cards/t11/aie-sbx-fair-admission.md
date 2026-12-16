---
id: aie-sbx-fair-admission
node: t11.multi-tenant-quota-budget-cost-attribution
type: qa
step: 3
tags: [实践]
---
## Q
**Multi-tenant · 沙箱平台的准入控制、租户配额与公平排队**｜实践 · 必会

你给成千上万个客户的 agent 提供沙箱（sandbox：隔离的一次性执行环境，通常一个 microVM）。某个客户一次提交 5,000 个创建请求，其他客户的正常请求排在后面等了几分钟。怎么设计？

## A
**入口立刻拒绝超限（429 加 `Retry-After`），按资源维度给租户配额，已接受的请求按租户轮转取任务并设并发上限，让一个租户的洪峰主要拖慢它自己。** 根因：FIFO 加无限队列会让一个租户的突发挤住所有人。三层，从外到内：

1. **准入控制（admission control）：** 入口按租户检查，超了**立刻拒绝**（429 加 `Retry-After`），不让请求在队列里堆积；每个租户有排队上限，队列满说明它在制造负载，让它的调用方去退避；
2. **租户配额（quota）：** 限资源维度，不只是请求数：**并发沙箱数**、**创建速率**、**CPU 分配速率**（每分钟新分配多少 vCPU）、单次会话最长时长。分配速率单独限，合理的理由（页面没写，是我的判断）是创建洪峰占主机启动资源，拖慢同机其他租户。**配额可随"信任"增长。** Vercel Sandbox 的 vCPU 分配速率是动态的：Pro 团队空闲后从每分钟 150 vCPU 起步（约 18 个 8 vCPU 的沙箱），持续创建时每分钟再加 500，最高每分钟 5,000；连续 10 分钟没创建就回到起点。并发沙箱数是固定上限（Hobby 10，Pro 和 Enterprise 10,000）。新租户或突然冒出的租户不能一上来打满，持续稳定使用的才逐步放开；
3. **公平排队（fair queueing）：** 对已接受的请求按租户轮转取任务，不用 FIFO（FIFO 下一个租户突发 5,000 个，后面的都等它），并给每个租户一个**并发运行上限**。

```python
from collections import deque

class FairScheduler:
    def __init__(self, max_queued=100, max_running=3):
        self.max_queued, self.max_running = max_queued, max_running
        self.queues: dict[str, deque] = {}
        self.running: dict[str, int] = {}
        self._order: deque[str] = deque()          # 有待办任务的租户的轮转顺序

    def admit(self, tenant, job) -> bool:
        q = self.queues.setdefault(tenant, deque())
        if len(q) >= self.max_queued:
            return False                            # 在门口拒绝，调用方收到 429
        if not q and tenant not in self._order:
            self._order.append(tenant)
        q.append(job)
        return True

    def next(self):
        for _ in range(len(self._order)):
            tenant = self._order[0]
            self._order.rotate(-1)                  # 无论是否取到，都轮到队尾
            q = self.queues[tenant]
            if q and self.running.get(tenant, 0) < self.max_running:
                self.running[tenant] = self.running.get(tenant, 0) + 1
                if len(q) == 1:
                    self._order.remove(tenant)      # 最后一个任务出队：移出轮转
                return tenant, q.popleft()
        return None

    def done(self, tenant):
        self.running[tenant] -= 1
        if self.queues[tenant] and tenant not in self._order:
            self._order.append(tenant)
```

验证：`burst` 入队 500 个、`small` 1 个，`max_running=2`，连取 4 次：前两次内必有 `small`，`burst` 最多 2 次，`done("burst")` 后又能取；`max_queued=2` 时第三个 `admit` 返回 `False`。

```mermaid
flowchart TD
  A["请求"] --> B{"租户排队数 ≥ 上限？"}
  B -- "是" --> C["429 拒绝"]
  B -- "否" --> D["租户自己的队列"]
  D --> E["轮转选下一个租户"]
  E --> F{"该租户运行数 < 并发上限？"}
  F -- "是" --> G["创建沙箱"]
  F -- "否" --> E
```

**扩展：** 付费租户权重更大（加权轮转）；整体过载时先限**超额**租户，再对全体降级（舍弃低优先级批量任务）。**软硬阈值：** 配额 80% 通知租户，100% 拒绝。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 定价与限额 vercel.com/docs/sandbox/pricing（并发沙箱数；"API quotas" 一节的 vCPU 分配速率动态配额；2026-12-15 读；数字随套餐和时间变化）。调度代码为本机整理并验证

</details>
