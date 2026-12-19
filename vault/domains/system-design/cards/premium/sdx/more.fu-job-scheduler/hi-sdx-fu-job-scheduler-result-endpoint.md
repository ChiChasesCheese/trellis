---
id: hi-sdx-fu-job-scheduler-result-endpoint
node: more.fu-job-scheduler
type: qa
step: 3
tags: [面试题]
---
## Q
**异步 job 服务 · 状态与结果接口**｜面试题 · 必会

面试官：「设计一个异步 job 服务：客户端提交由多个任务组成的 job，服务在 worker 池上异步执行，提交立刻返回 job id。结果怎么给客户端？结果很大时呢？」

## A
**一句话：** `POST /jobs` 带幂等键，返回 202 和 job id；`GET /jobs/{id}` 只返回状态和摘要；`POST /jobs/{id}/cancel` 幂等。结果单独取：小的随摘要返回，大的是一个带过期时间的对象存储地址。

```mermaid
flowchart TD
  C[客户端] -->|POST 幂等键| A[API]
  A -->|202 job id| C
  C -->|轮询 GET| A
  A --> DB[job 表]
  C -->|预签名 URL| S[对象存储]
```

| 接口 | 返回 |
|---|---|
| `GET /jobs/{id}` | 状态、各状态任务个数、`result`（终态才有）|
| `GET /jobs/{id}/tasks?cursor=` | 分页的任务列表，附失败原因 |
| 结果大于上限 | `{url, size, expires_at}`，不内联 |

**结果对象：** 终态时 `result` 为 `{summary, artifact}`：`summary` 是几 KB 内的计数和关键值；`artifact` 是对象存储里的完整结果，URL 是预签名的，有效期短（比如 15 分钟），客户端过期后再 GET 一次拿新的。结果本身的保留期（比如 7 天）和 URL 有效期是两回事；过了保留期，取结果返回 `410 Gone`，不是 404。

**为什么状态接口必须小：** 轮询是热路径。1 万个客户端每 2 秒轮询一次，是 5,000 QPS。如果每次内联 1 MB 的结果，出口流量 5,000 × 1 MB = 5 GB/s；只返回 1 KB 的摘要则是 5 MB/s。大结果让客户端按需下载，下载走对象存储，不经过 API。

**Staff 层：**
- 任务列表一定分页：一个 job 可以有上百万个任务，没有分页的接口自己就能压垮 API。
- 少轮询：提供 `Retry-After`，或者完成时回调 webhook；轮询的间隔由服务端建议，避免客户端自己定 100 ms。
- 同一个幂等键、不同参数，返回 422；同一个键的第一次请求还在处理，返回 409；服务端保存第一次请求的响应，重复请求原样返回。
- 状态是终态后不再变化，可以放心缓存；未终态的响应带 `ETag`，未变化时返回 304。

<details class="pt" markdown="1"><summary>追问</summary>

- **取消和完成同时到？** 取消用条件更新，只有非终态才能转 cancelled；返回的是实际的最终状态，不是报错。
- **结果要鉴权？** 预签名 URL 在生成时检查调用者对该 job 的权限，URL 本身是持有者凭证，所以有效期要短。

</details>
