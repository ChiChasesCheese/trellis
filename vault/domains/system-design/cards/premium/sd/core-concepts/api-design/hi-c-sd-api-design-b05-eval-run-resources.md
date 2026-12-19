---
id: hi-c-sd-api-design-b05-eval-run-resources
node: sd.core-concepts.api-design.beyond
type: qa
step: 5
---
## Q
**长任务 API 的资源模型：启动评测运行、取结果、取消**｜面试题 · 必会

面试官：「设计一个启动评测运行（eval run，一批任务交给一个模型或 agent 跑一遍并打分）并取回结果的 API。POST 的幂等怎么做？取消做什么？」

## A
**一句话：** 运行是一个资源：`POST` 创建返回 202 和 `Location`，`GET` 看状态与进度，结果是它的子资源，取消是一个显式动作；创建带 `Idempotency-Key`，重复提交拿到同一个运行。

```
POST /eval-runs              Idempotency-Key: k-81
  -> 202 Accepted            Location: /eval-runs/r_42
GET  /eval-runs/r_42
  -> {"status": "running", "done": 120, "total": 800, "pinned": {...}}
GET  /eval-runs/r_42/results?cursor=...&limit=100
POST /eval-runs/r_42/cancel
```

```mermaid
flowchart TD
  A[queued] --> B[running]
  B --> C[succeeded]
  B --> D[failed]
  A --> E[cancelling]
  B --> E
  E --> F[cancelled]
```

**按这个顺序讲：**
1. **创建：** 校验输入后落一条运行记录就返回 202，不等任务跑完。响应体要描述当前状态并指向状态地址，这是 202 本来的用法。
2. **幂等：** 第一次请求的状态码和正文被保存，同键重发原样重放；同键不同内容是错误；两个同键请求并发，后者等待或收到 409；键保留一个有文档说明的期限（Stripe 的做法是至少 24 小时）。
3. **状态资源：** 状态取值固定（`queued`、`running`、`succeeded`、`failed`、`cancelling`、`cancelled`），带进度计数 `done` 和 `total`，以及这次运行钉住的输入。
4. **结果是子资源：** 单独分页读取，不塞进状态响应；大的产物（对话记录）给对象存储的链接。
5. **取消是动作，不是 `DELETE`：** 运行记录要保留，供查看已出的部分结果。
6. **错误：** 稳定的机器可读错误码，带「可否重试」；429 带 `Retry-After`。
7. **完成通知：** 短运行轮询，长运行用 webhook 或邮件。

**取消到底做什么：**
- **协作式：** 取消请求只设标志，工作者在两个任务之间检查并停下；运行先到 `cancelling`，工作者都停了才到终态 `cancelled`。
- **幂等：** 重复取消返回同一个状态；取消一个已结束的运行返回它的最终状态，不报错。
- **部分结果保留：** 已写入的结果仍可读，响应里标 `partial: true`；不回滚，也不继续算费。

**Staff 层：**
- 轮询要限速并支持 `ETag`，状态读是按主键的查询，便宜，但十万个客户端每秒轮询一次也是十万 QPS。
- 取消和完成同时发生是竞态：状态转换用条件更新（`WHERE status = 'running'`），让数据库裁决。

<details class="pt" markdown="1"><summary>追问</summary>

- **为什么结果不放进状态响应？** 状态要快且小，轮询频繁；结果可能有几十万条，要分页。
- **取消时已经在花钱的任务呢？** 正在跑的那个任务可以让它跑完，也可以中断；在合同里写清楚，并按已完成的任务计费。
</details>
