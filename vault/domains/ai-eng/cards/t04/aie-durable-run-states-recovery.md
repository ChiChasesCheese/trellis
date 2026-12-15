---
id: aie-durable-run-states-recovery
node: t04.durable-execution-checkpoint
type: qa
step: 4
tags: [实践]
---
## Q
**Durable execution · 用显式的 run 状态让崩溃恢复变成"查表"**｜实践 · 必会

自己实现一个会做写操作的 agent 任务队列。worker 崩溃后，另一个 worker 接手，怎么知道这个 run 做到哪、能不能直接重做？

## A
**把 run 的阶段写成显式状态，存进数据库，每次转换都是一条受保护的更新。** 常见的状态：

- `planning`：在生成计划，还没有外部副作用，崩溃后**可以直接重新规划**；
- `awaiting_approval`：计划已生成，等人批准。崩溃后继续等，不要重复发审批请求，除非已过期；
- `executing`：正在执行步骤，另存 `step`（第几步）和 `phase`（`intent` 表示调用前已写意图，`done` 表示结果已落库）。崩溃后看 `phase`：`done` 的步骤跳过；`intent` 的**读**步骤直接重做；`intent` 的**写**步骤按 `result_unknown` 处理，先查再决定；
- `result_unknown`：发出了写调用但不知道结果（超时或崩溃在调用返回之前）。**先用幂等键查询目标的真实状态，再决定重做**；
- `done` / `failed`：终态。

没有这些状态时，worker 只能看日志"猜"：这一步做没做？猜错一次，就是重复付款或漏做。有了状态，恢复就是 `recover(run)`：读一行，查表，得到动作。

```python
NEXT = {
    "planning": {"awaiting_approval", "executing", "failed"},
    "awaiting_approval": {"executing", "failed"},          # 拒绝或过期 -> failed
    "executing": {"done", "result_unknown", "failed"},
    "result_unknown": {"done", "executing", "failed"},     # 只能在查询过结果之后
    "done": set(), "failed": set(),
}

def move(run: dict, new: str, fence: int) -> None:
    """存储端的条件更新：过期的 worker 或不合法的边都被拒绝。"""
    if fence < run["fence"]:
        raise PermissionError("stale worker")
    if new not in NEXT[run["state"]]:
        raise ValueError(f'{run["state"]} -> {new}')
    run["state"], run["fence"] = new, fence

def recover(run: dict, steps: list[dict]) -> str:
    """run 存 (state, step, phase)；phase="intent" 是调用前写的，"done" 是结果落库后写的。"""
    st = run["state"]
    if st == "executing":
        if run["phase"] == "done":
            return f'skip to step {run["step"] + 1}'
        if steps[run["step"]]["write"]:         # 写调用已发出但没有结果：崩溃现场
            return "treat as result_unknown: query by idempotency key first"
        return f'redo read step {run["step"]}'  # 读可以安全重复
    return {
        "planning": "re-plan (nothing external happened)",
        "awaiting_approval": "keep waiting; do not re-ask unless expired",
        "result_unknown": "query the target by idempotency key before any retry",
    }.get(st, "nothing")
```

验证：`step=1, phase=intent` 的写步骤，`recover` 返回"按 result_unknown 处理，先按幂等键查询"；同一步 `phase=done` 返回 `skip to step 2`；`step=0` 的读步骤返回 `redo read step 0`；用更小的 fence 调 `move(..., "done", 0)` 抛 `PermissionError: stale worker`；从 `result_unknown` 直接回 `planning` 抛 `ValueError`。

```mermaid
stateDiagram-v2
  [*] --> planning
  planning --> awaiting_approval: 需要审批
  planning --> executing: 无需审批
  awaiting_approval --> executing: 批准
  awaiting_approval --> failed: 拒绝 / 过期
  executing --> done: 全部成功
  executing --> result_unknown: 调用超时 / 崩溃
  result_unknown --> executing: 查到未执行
  result_unknown --> done: 查到已执行
  executing --> failed
```

**两个设计点：**
- **意图在调用前写、结果在调用后写：** 发起写调用**之前**先把 `(executing, step=N, phase=intent)` 落库，结果回来再改成 `phase=done`。崩溃后看到 `intent` 而没有 `done`，就知道"发出了、结果未知"；没有这个字段，崩溃恢复只能猜；
- **fence 放在存储端：** `move` 的条件更新带 fencing token（每次领取任务时递增的数字），旧 worker 醒来后写不进去。

**这不是 Temporal 的替代品：** 事件历史加重放能自动保存局部变量和调度定时器；自己做状态表适合步骤少、边界清晰、不想引入引擎的任务。
