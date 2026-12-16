---
id: aie-sandbox-state-warm-pool
node: t04.agent-sandbox-execution-environment.state
type: qa
step: 2
tags: [实践]
---
## Q
**沙箱状态 · 冷启动和预热池：怎样把"创建沙箱"从几秒缩到接近即时**｜实践 · 必会

agent 每次用户提问都要一个干净沙箱，装依赖要 40 秒，用户等不起。怎样缩短启动和准备时间？预热池有什么坑？

## A
**冷启动（cold start）= 三段时间相加：**
1. **起虚拟机：** 调度到某台主机、启动 VMM、引导客户机内核。Firecracker 规格是 ≤ 125 ms，已经很小；
2. **装运行时和依赖：** 镜像里没有的话，`pip install`、`npm install` 动辄几十秒，**通常是最大的一段**；
3. **加载代码和数据：** 克隆仓库、下载数据集。

**缓解办法，按能省的段排序：**
- **小而齐全的镜像：** 依赖烧进镜像（Vercel 用自定义镜像放进它的镜像仓库）；镜像小，拉取和启动也快；
- **快照当模板：** 装好依赖后拍一次快照，之后从快照创建沙箱，跳过安装，比从头创建快（Vercel 文档的说法）；
- **预热池（warm pool）：** 提前启动一批**空白**沙箱待命，请求来了直接取一个，同时后台补一个。取出的延迟只剩"把任务交给它"；
- **有限的常驻：** 常驻的沙箱要付内存费，所以池大小要算。

**池该多大：** 池是用来吸收"取走速度 > 补充速度"的突发。粗算：池大小 ≳ 到达速率 × 补一个所需时间。例：每秒 20 个请求，补一个沙箱 2 秒（含装运行时），则 20 × 2 = 40 个才能撑住持续突发；若只补 VM 的 125 ms，20 × 0.125 = 2.5，3 个就够。池空了，请求退化成冷启动，所以要监控"池命中率"和"取沙箱的等待时间"。

```python
import asyncio

class WarmPool:
    def __init__(self, boot, size):
        self.boot, self.size = boot, size
        self.ready, self.booting = asyncio.Queue(), 0

    def refill(self):
        while self.ready.qsize() + self.booting < self.size:
            self.booting += 1
            asyncio.create_task(self._boot_one())

    async def _boot_one(self):
        try:
            box = await self.boot()        # 慢：起 VM，可能失败
        except Exception:
            return                         # 失败：放弃这一个，别让池卡死
        finally:
            self.booting -= 1              # 成败都释放"启动中"的名额
        await self.ready.put(box)

    async def acquire(self):
        self.refill()
        box = await self.ready.get()       # 池空就等：退化成冷启动
        self.refill()
        return box                         # 用完销毁，不放回池
```

验证两条路径：（1）`boot` 用 `sleep(0.2)` 模拟，`size=2`、预热完成后连续取 3 个：前两个几乎即时返回（< 50 ms），第三个要等约 200 ms 的新启动；（2）`boot` 第一次抛异常、之后成功，`size=1`：失败后 `booting == 0` 且池为空，下一次 `refill()` 成功补上 1 个。如果不在 `finally` 里递减 `booting`，失败的那次会永久占着名额，`refill` 以为"还在启动"，池从此不再补充，而且没有任何报错。真实实现还要对连续失败做退避和告警。

**池的三个坑：**
- **绝不复用给另一个租户：** 池里放的是**从未被任何租户用过**的空白沙箱；用完就销毁，不放回池，否则上一个租户的数据残留给下一个；
- **按租户的差异化配置不能预热：** 出口策略、凭据、镜像、规格不同的沙箱不能共用一个池。通用做法：池里放默认规格，租户专属的配置在取出后再应用（出口策略可以在运行时切换，凭据靠出口注入，所以取出后设置即可）；
- **预热池有成本：** 空闲的池也占内存费，要权衡它省下的延迟；池里的沙箱要有空闲上限时间（TTL），到点销毁重建，避免长期空转和镜像过期。

<details class="pt" markdown="1"><summary>出处</summary>

Firecracker 仓库 SPECIFICATION.md（启动 ≤ 125 ms，2026-12-15 读）；Vercel Sandbox 文档 Snapshots 页 vercel.com/docs/sandbox/concepts/snapshots（从快照创建比从头创建快）与 Concepts 页（镜像来源，2026-12-15 读）；池大小的估算和 `WarmPool` 代码（含失败路径）为本机整理并运行验证，不是 Vercel 的实现

</details>
