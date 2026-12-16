---
id: vcl-wf-say-retries
node: stack.workflow
type: qa
step: 9
---
## Q
面试里被问"step 会被重试、可能执行多次，你怎么保证副作用正确"，怎么答？

## A
**契约是至少一次执行，所以每个 step 都要幂等。**
1. 每个 step 做成幂等：幂等键、upsert，或同一事务里先检查再执行。
2. Workflow SDK 默认：失败的 step 重试 3 次（共 4 次尝试）；`FatalError` 停止重试；retry-after 错误类设下次尝试前的等待。
3. 每次 step 调用有稳定的 `stepId`，重试不变，直接作第三方 API 的幂等键。
4. 超时、结果未知：先查下游状态再决定重做，别盲目重发。
5. 部分失败用 saga 补偿，不假装原子。
6. 同一请求只启动一个 run：用 hook token 当 run 的幂等键，重复 `start()` 抛 `HookConflictError`，带持有者的 `conflictingRunId`。

**追问：**
- **幂等键从哪来？** 业务键（订单号、请求 id）优先，否则稳定的 `stepId`。
- **补偿本身失败？** 补偿也是幂等的 step、会重试；最终失败转人工。
- **重试风暴？** 退避（`attempt` 的函数）、遵守 429 的 retry-after、设 `maxRetries`；共享上游限速用 `experimental_rateLimit()`。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://workflow-sdk.dev/docs/foundations/errors-and-retries；https://workflow-sdk.dev/docs/foundations/idempotency（2026-12-15 读）

</details>
