---
id: vcl-wf-retry-idempotency
node: stack.workflow
type: qa
step: 3
---
## Q
Workflow SDK 的 step 失败后怎么重试？step 可能被执行不止一次，怎么保证副作用正确？

## A
**默认值：** step 抛出任何未捕获错误就重试，默认最多重试 3 次，即总共最多 4 次尝试。给 step 函数设 `maxRetries`：5 表示共 6 次，0 表示只跑一次。失败后默认立即重新入队。step 内可用 `getStepMetadata()` 读当前 `attempt` 和总次数 `maxAttempts`，让最后一次尝试走不同逻辑。

**控制重试的两种错误：**
- **`FatalError`：** 明确告诉系统别重试（比如 404）。无法序列化参数或返回值的 step 也等同 fatal，因为失败是确定性的。
- **retry-after 错误类**（带 `retryAfter` 参数，可写成 "1m" 这样的时长字符串、毫秒数或 Date）：用于 429 这类"稍后再来"，还能配合 `attempt` 写指数退避，例如 `attempt ** 2 * 1000` 毫秒。
- 想让所有 run 一起遵守上游限速，在 workflow 里调用 `experimental_rateLimit()`；step 里仍要处理 429，因为重试不等新的名额。

```mermaid
flowchart TD
  A["step 执行"] --> B{"结果"}
  B -- "成功" --> C["结果落日志"]
  B -- "FatalError" --> D["直接失败"]
  B -- "retry-after 错误" --> E["等 retryAfter 后重试"]
  B -- "其他错误" --> F{"重试次数用完？"}
  F -- "否" --> G["立即重新入队"]
  F -- "是" --> D
  G --> A
  E --> A
```

**为什么要幂等：** 执行语义是至少一次。典型事故：扣款成功但响应丢了，step 被判失败，重试时再扣一次。已完成的 step 重放时用记录的结果，但被中断的那个 step 可能再执行一次。
- **step 级幂等：** 每次 step 调用有稳定的 `stepId`，重试不变，直接当作第三方 API 的 idempotency key（比如支付接口的 `idempotencyKey`）。如果 run 允许"推测式决策"，同一位置可能到达不同 step，就把动作名拼进 key，如 `stepId:charge`。
- **run 级幂等：** 同一个请求发两次，只该启动一个 run。hook（让 workflow 等外部事件的带 token 的等待点）的 token 同一时间只能被一个 run 持有，所以可以当 run 的幂等键：`start()` 带上 token；重复启动会抛 `HookConflictError`，里面有持有者的 `conflictingRunId`，可以直接把后续数据送给已有的 run。
- **结果未知：** 超时但不知道对方是否已执行时，先查下游状态，再决定重做。
- **补偿：** 部分失败不假装原子，用 saga 补偿：补偿本身也是 step（要幂等、会重试），并且只有对应的正向 step 成功之后才登记它的补偿，否则会撤销一件没做过的事。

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
