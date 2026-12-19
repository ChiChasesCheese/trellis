---
id: hi-sdx-api-webhook-takehome-to-prod
node: more.api-grpc-webhook
type: qa
step: 4
---
## Q
**从作业到生产：为什么是 SQLite，生产换成什么**｜面试题 · 追问

面试官：「你的 webhook 投递系统用的是 SQLite。为什么？上线你会换成什么，哪些地方要改？你怎么测的它？」

## A
**一句话：** 老实说：SQLite 是单文件、无服务进程的存储，适合作业和测试；它同一时刻只允许一个写者，所以多 worker 进程的投递系统要换成服务器数据库。换的时候改的不是 SQL 方言，而是并发模型：认领、租约、分区。

```mermaid
flowchart TD
  A[SQLite 单写者] --> B[Postgres]
  B --> C[认领 SKIP LOCKED]
  B --> D[租约和尝试计数]
  B --> E[按时间分区]
  B --> F[量大再接 Kafka]
```

**按这个顺序讲：**
1. **选择的理由：** 一个文件、零部署、测试里直接用内存库。限制要说出来：开了 WAL 模式，读写可以并行，但只有一个 WAL 文件，所以同一时刻只有一个写者；所有进程必须在同一台机器上（WAL 靠共享内存，网络文件系统不行）；WAL 模式下查询也可能遇到 `SQLITE_BUSY`，要处理。
2. **生产换成什么：** Postgres，多个 worker 进程甚至多台机器同时认领；认领语句用 `FOR UPDATE SKIP LOCKED`（跳过被别人锁住的行），行上有租约到期时间和尝试计数，崩溃的 worker 的活过期后被别人接手。
3. **表怎么放：** 投递表按时间分区，过期数据直接 `DROP` 分区，不做大批量 `DELETE`；认领条件用一个只含待投递行的部分索引。
4. **什么时候接 Kafka 或队列：** 单库认领吞吐到顶，或一个事件要扇出给很多消费者时；重试时间仍存在表里，由调度器扫描。
5. **有时间再加：** 每个端点的熔断器、状态和尝试日志 API、死信记录加重放工具、「最老未投递事件年龄」指标。
6. **怎么测：** 注入时钟，不真的 `sleep`；假端点能按需失败；签名测试（已知向量、改一个字节、时间戳过期）；崩溃重启测试：在认领之后、标成功之前杀进程，重启后只多发一次、不丢。

```python
import random
from types import SimpleNamespace
MAX_ATTEMPTS = 5
def deliver(send, clock, rng):
    times = []
    for attempt in range(1, MAX_ATTEMPTS + 1):
        times.append(clock.t)
        if send(attempt):                            # 假端点：按需失败
            return "succeeded", times
        clock.t += min(300, 2 ** attempt) * rng.uniform(0.5, 1.0)   # 退避加抖动，只拨时钟不 sleep
    return "failed", times
clock = SimpleNamespace(t=0.0)                       # 注入的时钟
state, times = deliver(lambda a: a >= 4, clock, random.Random(1))
print(state, [round(b - a, 2) for a, b in zip(times, times[1:])])
clock.t = 0.0
print(deliver(lambda a: False, clock, random.Random(1))[0])
```

假端点前三次失败：输出 `succeeded [1.13, 3.69, 7.06]` 和 `failed`，间隔（秒）每个都落在 2ⁿ 的一半到全部之间；永远失败的端点在第五次后进 `failed`。

**Staff 层：**
- 一个写者的上限是吞吐，不是正确性：作业规模足够，说清上限在哪就是好答案。
- 崩溃测试证明的是至少一次：重启后可能重发，所以接收方要按事件 id 去重。

<details class="pt" markdown="1"><summary>追问</summary>

- **为什么不一开始就用 Postgres？** 作业要求别人一条命令跑起来；换存储的代价小，只要认领、租约这些接口被隔离在一层。
- **SQLite 能用在生产吗？** 单机、写入量小、能接受单写者时可以；多机部署不行。
</details>
