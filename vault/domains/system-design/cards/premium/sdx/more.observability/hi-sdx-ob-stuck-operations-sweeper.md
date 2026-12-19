---
id: hi-sdx-ob-stuck-operations-sweeper
node: more.observability
type: qa
step: 9
---
## Q
**哪些操作卡住了 · 结果分类、状态与年龄视图、sweeper**｜补充 · 可观测性 · 追问

面试官：「怎么发现『悄悄失败』的操作？不是抛异常的那种，是没人知道它没做完。」

## A
**一句话：** 悄悄失败不会抛异常，只能靠不变量和年龄发现：给每个操作一个明确的状态，按状态和年龄列出来，再用一个定时 sweeper 把超龄的操作拿去问 vendor。

**结果分四类，每类一个计数器：** succeeded、failed、partially succeeded（部分成功）、outcome unknown（超时，不知道对方做没做）。只有前两类的系统，会把后两类记成成功或失败，错都藏在里面。

**不变量抓悄悄失败：** 异常只抓得到「调用失败」，抓不到「调用成功但没做完」。写成检查：一个批量作业标 succeeded 时，成功子项数必须等于预期子项数；30 个里只成了 28 个，就是 partial，不是 succeeded。一个 200 响应里带着错误体，也在这里被抓出来。

**视图按状态和年龄列，不按时间顺序：**

| 作业 | 状态 | 年龄 | 该做什么 |
|---|---|---|---|
| J1 | PENDING | 2 分钟 | 正常，等 |
| J2 | PENDING | 47 分钟 | 超过 15 分钟阈值，问 vendor |
| J3 | PENDING | 3 小时 | 问 vendor，查不到就用同一个幂等键重发 |
| J4 | UNKNOWN | 30 分钟，已扫 3 次 | 人工升级 |

```mermaid
flowchart TD
  A[PENDING] -->|超龄| B[按引用号问 vendor]
  B -->|已完成| C[SUCCEEDED]
  B -->|查不到| D[同一个键重发]
  B -->|仍不清楚| E[UNKNOWN]
  E -->|扫满 3 次| F[升级给人]
```

```python
LIMIT = {"PENDING": timedelta(minutes=15), "UNKNOWN": timedelta(minutes=5)}

def sweep(rows, vendor_status, retry, escalate):
    for r in rows:
        limit = LIMIT.get(r["state"])
        if limit is None or NOW - r["since"] < limit:
            continue                              # 终态，或还没超龄
        seen = vendor_status(r["vendor_ref"] or r["idem_key"])   # 按引用号问，不猜
        if seen == "done":
            r["state"] = "SUCCEEDED"
        elif seen == "absent":
            retry(r["idem_key"])                  # 同一个键：重发不会做两次
        elif r["sweeps"] >= 3:
            escalate(r)                           # 三轮还没结论，交给人
            r["state"] = "ESCALATED"              # 终态之外的新状态：不会每轮重复升级
        else:
            r["sweeps"] += 1
            r["state"] = "UNKNOWN"
```

**Staff 层：**
- 阈值按操作类型定，取该类型 p99 耗时的几倍，不是一个全局数。全局 15 分钟会让一个 2 小时的批量作业天天误报，同时让一个 10 秒的调用卡 14 分钟才被发现。
- 「查不到就重发」只在 vendor 按幂等键去重时才安全；vendor 不去重，就只能先查、再人工决定，不能自动重发。
- 看板上三个数先看：超龄作业的条数、最老的一条多老、UNKNOWN 的条数。UNKNOWN 持续上涨，说明 vendor 在变慢，比成功率更早出现。
- sweeper 本身要被监控：它没跑，就没人会发现卡住的作业，所以要对「上一次 sweep 的时间」告警。

<details class="pt" markdown="1"><summary>追问</summary>

- **两个 sweeper 同时扫同一行？** 更新带条件（状态和版本号），或先拿租约；另一个更新失败就跳过。重发走幂等键，双发也无害。
- **UNKNOWN 期间占着的资源要放吗？** 不放。多占一会儿比超卖安全，等查到明确结果再放。
- **对账和 sweeper 的区别？** sweeper 处理单个超龄作业，分钟级；对账比较两边的全量记录，按天，抓 sweeper 看不到的差异。

</details>
