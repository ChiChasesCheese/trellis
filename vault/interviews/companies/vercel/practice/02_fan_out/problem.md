# 02 · 并发扇出：限流、重试、部分失败和取消

限时 60 分钟，Python（标准库 + `asyncio`）。

第一遍先做 Part 1–2（约 33 分钟），跑 `-m \"part1 or part2\"` 的测试；Part 3–4（约 27 分钟）对应面试官的追问，第二遍再做全套。

一个 agent 经常要一次查很多东西：对同一个 API 发出几十上百个请求，再把结果汇总给模型。这件事看起来简单，实际要同时管住五件事：同时在飞的请求数不能超过上限；每个请求要有超时；只有"重试有用"的失败才重试（对方限流、对方出错、网络超时），"你的请求本身有错"的失败重试一万次也没用；某几个请求最终失败时，其余的结果不能丢；调用方取消时，正在飞的请求要被取消、还没发的不再发。这组练习把这五件事一步步搭起来，所有等待都通过注入的 `sleep` 和随机数发生器完成，测试不需要真的睡觉。

## 背景：先把几个词说清楚

| 词 | 白话 |
|---|---|
| 扇出（fan-out） | 把一批请求同时发出去，再把结果收回来 |
| 并发上限（concurrency limit） | 同一时刻最多多少个请求在途中，用 `asyncio.Semaphore` 控制 |
| 可重试错误（retryable） | 再试一次可能成功：429（太频繁）、5xx（对方出错）、超时、连接失败。4xx（除 429）是请求本身错了，不重试 |
| `Retry-After` | 429 或 503 响应里的头，告诉你"过这么多秒再来"。按 RFC 9110 只有两种写法：一串 ASCII 数字（秒），或者一个 HTTP 日期（`Wed, 21 Oct 2026 07:28:00 GMT`） |
| 指数退避（exponential backoff） | 第 `n` 次失败后等待的上限是 `base * 2^(n-1)`，封顶 `cap` |
| 抖动（jitter） | 实际等待是 `[0, 上限]` 里的随机数（full jitter），让很多个同时失败的请求不会同一时刻再撞上去 |
| 部分结果（partial results） | 一批里有成功有失败时，每一项各自带状态，而不是整批抛一个异常 |
| 整体期限（deadline） | 一个绝对时间点（在注入的时钟上）：过了它就不再睡、不再开始新的尝试，哪怕次数还没用完 |
| 传输层（transport） | 真正发包的那一层（真实代码里是 httpx / aiohttp 的连接池）。测试里换成一个"剧本传输层"，不碰网络 |

## 接口约定

`starter.py` 已经给出 `Request`、`Response`、`Timeouts`、`ApiError` 及其子类。`Response.headers` 的键名由传输层给出，大小写不定，所以查头时要**不区分大小写**。传输层对象有两个方法：`async send(request, timeouts) -> Response`（不因为 4xx / 5xx 抛异常，可以抛 `ConnectionError`、`TimeoutError`）和 `async aclose()`。

| 错误类 | 对应 | `retryable` |
|---|---|---|
| `ClientError` | 4xx，429 除外 | 否 |
| `RateLimited` | 429，带 `retry_after` | 是 |
| `ServerError` | 5xx | 是 |
| `ApiTimeout` | 超时 | 是 |
| `ConnectionFailed` | 连接失败 | 是 |

## 任务

### Part 1：一个可复用的客户端（约 18 分钟）

- `parse_retry_after(value, now=None) -> float | None`：只认 RFC 9110 的两种写法，其余一律 `None`。
  - 秒数：去掉首尾空白后**全是 ASCII 数字**（`"120"`），返回浮点秒数；超过 10⁹ 的当乱码。**不要用 `float()`**：它会接受 `"1_0"`（10.0）、`"1e3"`、`"2.5"`、`"+5"`、`"nan"`、`"inf"`、全角数字，这些都不是合法写法，都返回 `None`。
  - HTTP 日期：返回它相对 `now`（epoch 秒，缺省 `time.time()`）的秒数；已经过去给 `0.0`；带时区、能解析才算数，解析失败给 `None`。
- `raise_for_status(resp, now=None) -> Response`：状态码 `< 400` 原样返回；429 抛 `RateLimited`（带解析出的 `retry_after`，头名不区分大小写）；`>= 500` 抛 `ServerError`；其余 4xx 抛 `ClientError`（不带 `retry_after`）。错误的 `status` 字段是状态码。
- `ApiClient(transport, auth, timeouts, clock=time.time)`：整个运行共用**一个**客户端和传输层（连接池只建一次）。`clock` 只用来给 HTTP 日期形式的 `Retry-After` 算秒数。
  - 异步上下文管理器，退出时关传输层；`aclose()` 可重复调用，只关一次；公开属性 `closed` 在关闭后为 `True`；关闭后 `get` 抛 `RuntimeError`。
  - `async get(path)`：每次调用时才向 `auth()` 要凭证，放进 `authorization: Bearer <token>` 头（凭证会轮换，不能写死也不能在构造时取一次）；把 `Timeouts(connect, read, total)` 原样交给传输层，自己用 `total` 做整体期限；超时（包括传输层自己抛的 `TimeoutError`）变 `ApiTimeout`，`ConnectionError` 变 `ConnectionFailed`，其余状态码走 `raise_for_status`。

### Part 2：重试（约 15 分钟）

- `RetryPolicy(max_attempts=4, base=0.5, cap=8.0)`：`max_attempts` 是**总尝试次数**。
- `backoff_delay(attempt, policy, rng, retry_after=None) -> float`：第 `attempt` 次失败（从 1 数）之后的等待：`rng.random() * min(cap, base * 2^(attempt-1))`；如果服务器给了 `retry_after`，等待是 `max(上面的值, retry_after)`（取较大者，不是相加；即使超过 `cap` 也按服务器说的）。
- `async call_with_retry(attempt_fn, policy, *, sleep, rng) -> Outcome`：反复调用 `attempt_fn`。
  - 成功：`ok=True`，`value` 是返回值，`outcome="ok"`。
  - 不可重试的 `ApiError`，或者任何不认识的异常：立刻停，`outcome="non_retryable"`，`error` 是那个异常。
  - 可重试错误：还有次数就 `await sleep(delay)` 再试；用完次数 `outcome="gave_up"`，`error` 是**最后一次**的错误，最后一次失败后不再睡。
  - `attempts` 是实际尝试次数，`delays` 记录每次睡了多久。
  - `CancelledError` 不是失败，不记录、不重试，直接往上抛。

### Part 3：扇出（约 12 分钟）

`async fan_out(client, paths, *, concurrency=4, policy=RetryPolicy(), sleep=asyncio.sleep, rng=None, deadline=None, clock=time.monotonic) -> list[ItemResult]`

- 每个 path 一个 `ItemResult(path, ok, response, error, attempts, outcome, status)`，结果顺序和输入一致；`status` 是最后看到的 HTTP 状态码（成功时是响应的，失败且有状态码时是错误的，否则 `None`）。
- 任何一项失败（含不认识的异常）都变成它自己的结果，**不影响其他项**，`fan_out` 本身不因此抛异常。
- 同时在飞的 `client.get` 不超过 `concurrency`（`< 1` 抛 `ValueError`）。**退避等待期间不占并发名额**：一个请求在睡觉重试时，别的请求可以用它的位置。
- 每项独立重试，重试规则同 Part 2；`Retry-After` 通过注入的 `sleep` 等待。`outcome` 的取值：`ok`、`non_retryable`、`gave_up`、`deadline`。
- `to_async(fn)`：把一个会阻塞的普通函数包成协程函数，放进工作线程执行，事件循环在等它的时候仍然能跑别的任务（`asyncio.to_thread`）。

### Part 4：取消和整体期限（约 15 分钟）

- 调用方取消 `fan_out`（或它所在的任务）：所有在飞的请求收到 `CancelledError`，还没开始的请求**不再发出**，没有遗留的后台任务，`CancelledError` 原样抛给调用方。取消发生在退避等待中时也一样。
- 整体期限：`call_with_retry` 和 `fan_out` 多接受 `deadline`（绝对时间）和 `clock`。第一次尝试一定会做；之后，如果这次要睡的时间会让时钟到达或超过 `deadline`（`clock() + delay >= deadline`，含恰好相等），就**不睡**，立刻以 `outcome="deadline"` 返回，`error` 仍是最后一次真实的错误；睡醒之后发现时钟已经到了期限，同样结束。服务器的 `Retry-After` 超出期限时也不等。`fan_out` 把同一个期限用于每一项。

## 例子

传输层剧本：`/flaky` 依次返回 503、502、200；`/missing` 返回 404；`/limited` 先返回 `429, retry-after: 2` 再返回 200。`max_attempts=3`：

| path | 尝试 | 结果 |
|---|---:|---|
| `/flaky` | 3 | `ok=True`，睡了两次 |
| `/missing` | 1 | `ok=False`，`outcome="non_retryable"`，`status=404` |
| `/limited` | 2 | `ok=True`，第一次等待不少于 2 秒 |

## 边界情况

- `Retry-After` 比 `cap` 还大：按服务器说的等。
- 同一批里 `/a` 在退避、`/b` 在排队、并发上限是 1：发出顺序是 `/a`、`/b`、`/a`。
- 传输层抛了 `ValueError`（我们自己的 bug）：只影响这一项，且不重试。
- 空的 path 列表：返回空列表。
- `Retry-After` 写成 `1_0`、`1e3`、`2.5`、全角数字：全部当作没有；写成日期：按当前时间算。
- 头名写成 `Retry-After`、`retry-after`、`RETRY-AFTER`：效果相同。
- 期限已经过了：第一次尝试仍然发出，成功就成功；失败了不再重试。
- 取消时最后一次失败刚好发生：不能把 `CancelledError` 当成"普通失败"记进结果。

## 面试官会追问

| 追问 | 答题要点 |
|---|---|
| `gather` 和 `TaskGroup` 怎么选？ | `gather` 默认第一个异常会抛给调用方，其余任务继续跑（泄漏）；`TaskGroup` 一个失败就取消兄弟。这里每项自己捕获错误变数据，用 `TaskGroup` 的好处是调用方被取消时所有子任务一起被取消、不留野任务 |
| 为什么要抖动？ | 一批请求同时遇到 503，没有抖动就会在同一时刻一起重试，再次压垮对方；full jitter 把重试摊开 |
| 退避为什么不占并发名额？ | 睡觉的请求没有占用对方的任何资源；占着名额会让整批吞吐掉到 1 |
| 什么请求可以安全重试？ | 幂等的（GET、带幂等键的 POST）。非幂等写入要先有幂等键，否则重试可能重复执行 |
| 总期限怎么加？ | 用绝对截止时间而不是剩余次数：退避前检查"睡完是否还在期限内"，不够就直接放弃并返回最后一个真实错误；还要想清楚是否也要在期限到时中断正在飞的请求（这里没有，靠单次超时） |
| `wait_for` 超时到底发生了什么？ | 它取消内层协程并**等取消完成**才抛 `TimeoutError`；内层如果吞掉取消，超时就会被拖住 |
| 阻塞库怎么办？ | `asyncio.to_thread`，不要在事件循环里直接调；线程不能被取消，超时只是不再等它 |
| 真实的 httpx 要配什么？ | 一个共用的 `AsyncClient`（连接池）、分开的 connect / read / total 超时、连接数上限；流式响应按行读，不要一次读完；测试用 `MockTransport` |

## 评分看什么

- 先问清楚：失败项怎么表示、顺序要不要保持、哪些错误算可重试。
- 重试规则全部由注入的 `sleep` 和 `rng` 驱动，测试里没有真实等待（只有超时用例用 0.01 秒）。
- 取消路径有测试：在飞的被取消、没开始的没发、没有遗留任务。
- 能说出 `Retry-After` 是下限，和抖动怎么合并。

## 怎么跑

```bash
cd vault/interviews/companies/vercel
uv run --project ../../../.. pytest practice/02_fan_out -q                 # 参考解
IMPL=starter uv run --project ../../../.. pytest practice/02_fan_out -q    # 你的 starter.py
```
