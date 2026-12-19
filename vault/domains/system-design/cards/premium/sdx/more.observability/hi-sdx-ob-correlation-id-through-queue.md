---
id: hi-sdx-ob-correlation-id-through-queue
node: more.observability
type: qa
step: 8
---
## Q
**异步作业没有可见性 · 先建什么，correlation id 怎么穿过队列**｜补充 · 可观测性 · 必会

面试官：「系统里有哪些操作在飞、哪些部分成功、哪些悄悄失败了，现在完全看不到。你先建什么？」

## A
**一句话：** 先建三样：一个从入口到每次 vendor 调用都不丢的 correlation id；每次操作尝试一行带结果的结构化日志；一个按状态和年龄看 in-flight 与卡住作业的视图。三样都要在第一个接口上线之前就有。

**按这个顺序讲：**
1. **一个 id，入口生成一次。** 请求进来时生成 correlation id，写进队列消息本身（消息头或字段，作用和 HTTP 里的 `traceparent` 头一样），worker 取出后绑定到上下文，之后每一行日志自动带上。
2. **发给 vendor 的调用带三样东西：** correlation id、幂等键、vendor 返回的自己的引用号。三个都写进日志，vendor 那边的工单、你这边的日志、重试记录用任意一个都能查到全程。
3. **每次尝试一行宽日志：** job、tenant、operation、attempt、outcome、duration、error class。
4. **结果有四种，不是两种：** succeeded、failed、partially succeeded、outcome unknown，每种一个计数器。
5. **每种操作类型的指标：** 速率、错误、延迟分位数、重试数；饱和信号看队列深度和最老消息的年龄。
6. **按症状告警：** 成功率和最老消息年龄，每条告警配 runbook，不对单独的 CPU 告警。

```mermaid
flowchart TD
  A[入口生成 id] --> B[写入队列消息]
  B --> C[worker 绑定 id]
  C --> D[每行日志带 id]
  C --> E[vendor 调用带 id]
  E --> F[vendor 引用号入日志]
```

**绑定的代码**（用 `contextvars`，保证协程和线程之间不串）：

```python
import contextvars, json, uuid
corr_id = contextvars.ContextVar("corr_id", default="-")

def log(**fields):                       # 每行日志自动带 id
    print(json.dumps({"corr_id": corr_id.get(), **fields}))

def enqueue(queue, job):                 # 入口：只生成一次，放进消息里
    cid = corr_id.get()
    if cid == "-":
        cid = uuid.uuid4().hex[:8]
    queue.append({"corr_id": cid, "job": job})

def worker(msg, vendor_call):
    token = corr_id.set(msg["corr_id"])  # 队列这一跳之后上下文是空的，从消息里恢复
    try:
        key = f'{msg["corr_id"]}:{msg["job"]}'     # 幂等键，重试时不变
        ref = vendor_call(key, headers={"X-Correlation-Id": msg["corr_id"]})
        log(op="vendor.submit", job=msg["job"], vendor_ref=ref, outcome="ok")
    finally:
        corr_id.reset(token)
```

**Staff 层：**
- 为什么要写进消息：worker 是另一个进程，晚几秒甚至几小时才跑，原请求的上下文早没了。不写进消息，id 在队列这一跳就断了；检查办法是契约测试：每条出队消息和每个出站 vendor 请求都必须带这个 id，缺了就让测试失败。
- baggage 里只放这个 id，不放 URL、租户名、用户标识：baggage 会随请求传给每个下游。需要的字段用 id 回查日志。
- 一家数据公司 2026-05 公开的服务重写里，起点就是「看不到哪些操作在飞、哪些部分成功、哪些悄悄失败」；它在第一个接口上线前先建了操作面板。
- 衡量：随机抽 20 个出错作业，用一个 id 一次查询能还原全程的比例，目标 100%；低于它说明某一跳漏传。

<details class="pt" markdown="1"><summary>追问</summary>

- **一个请求扇出 1,000 个子作业，用同一个 id 吗？** 父 id 保留，每个子作业另有自己的 job id，日志里两个都带，按父 id 查全貌，按 job id 查单个。
- **重试时 id 变不变？** 不变；变的是 attempt 号。幂等键也不变，否则 vendor 看到的是新请求。
- **没有 vendor 引用号怎么办？** 超时时可能没拿到。先写 PENDING 行再调用，id 和幂等键已经在里面，之后按它们向 vendor 查询。

</details>
