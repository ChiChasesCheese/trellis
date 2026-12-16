---
id: vcl-wf-retry-idempotency
node: stack.workflow
type: qa
step: 3
---
## Q
Workflow SDK 的 step 失败后怎么重试？step 可能被执行不止一次，怎么保证副作用正确？

## A
**step 是至少一次执行，副作用必须幂等：失败默认重试 3 次（共 4 次尝试），稳定的 `stepId` 当幂等键，结果未知先查下游，部分失败用 saga 补偿。**

**默认值：** step 抛出任何未捕获错误就重试，最多 3 次重试、共 4 次尝试，失败后立即重新入队；step 函数设 `maxRetries`：5 表示共 6 次，0 只跑一次。step 内 `getStepMetadata()` 读当前 `attempt` 和 `maxAttempts`，让最后一次尝试走不同逻辑。

**控制重试的两种错误：**
- **`FatalError`：** 明确告诉系统别重试（如 404）；无法序列化参数或返回值的 step 也等同 fatal（失败是确定性的）。
- **retry-after 错误类**（`retryAfter` 可写 "1m" 这样的时长字符串、毫秒数或 Date）：用于 429 这类"稍后再来"，配合 `attempt` 写指数退避，如 `attempt ** 2 * 1000` 毫秒。
- 想让所有 run 共守上游限速，workflow 里调 `experimental_rateLimit()`；step 里仍要处理 429，因为重试不等新名额。

```mermaid
flowchart TD
  B{"step 执行：<br/>结果"}
  B -- "成功" --> C["结果<br/>落日志"]
  B -- "出错" --> X{"哪种错误？"}
  X -- "FatalError" --> D["直接失败"]
  X -- "retry-after<br/>错误" --> E["等 retryAfter<br/>后重试"]
  X -- "其他错误" --> F{"重试次数<br/>用完？"}
  F -- "否" --> G["立即<br/>重新入队"]
  F -- "是" --> D
  G --> B
  E --> B
```

**为什么要幂等：** 典型事故：扣款成功但响应丢了，step 被判失败，重试再扣一次。已完成的 step 重放用记录的结果，被中断的可能再执行。
- **step 级：** 每次调用有稳定的 `stepId`，重试不变，直接当第三方 API 的 idempotency key（如支付接口的 `idempotencyKey`）。同一位置可能到不同 step 时（推测式决策），把动作名拼进 key，如 `stepId:charge`。
- **run 级：** 同一请求发两次只该启动一个 run。hook（workflow 等外部事件的带 token 等待点）的 token 同一时间只能被一个 run 持有，可当 run 的幂等键：`start()` 带 token；重复启动抛 `HookConflictError`，带持有者的 `conflictingRunId`，可把后续数据送给已有的 run。
- **结果未知：** 超时但不知对方是否已执行，先查下游状态再决定重做。
- **补偿：** 部分失败用 saga，不假装原子：补偿本身也是 step（要幂等、会重试），且只有对应正向 step 成功后才登记，否则会撤销一件没做过的事。

**Python 里的对应写法：**

```python
def charge_step(user_id: str, cents: int, step_id: str):
    # step_id 在重试之间不变，作为幂等键交给支付方去重
    return payments.charge(user_id, cents, idempotency_key=step_id)

def classify(status: int) -> str:
    if status == 429: return "retry_after"    # 对应带 retryAfter 的错误
    if status == 408 or status >= 500: return "retry"
    if status >= 400: return "fatal"          # 其他 4xx 重试也不会变：对应 FatalError
    return "ok"
```

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://workflow-sdk.dev/docs/foundations/errors-and-retries；https://workflow-sdk.dev/docs/foundations/idempotency；https://vercel.com/docs/workflows/concepts；https://vercel.com/docs/frameworks/agents/eve（2026-12-15 读）

</details>
