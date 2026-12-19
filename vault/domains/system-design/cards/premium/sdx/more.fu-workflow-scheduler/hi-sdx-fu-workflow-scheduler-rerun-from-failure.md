---
id: hi-sdx-fu-workflow-scheduler-rerun-from-failure
node: more.fu-workflow-scheduler
type: qa
step: 5
tags: [面试题]
---
## Q
**从失败处重跑，不重头来**｜面试题 · 必会

面试官：「一个有 50 个任务的 run，第 30 个失败了，下游被跳过。运维修好了原因，点「重跑」。你怎么做，才能不把前面 29 个成功的任务再跑一遍？」

## A
**一句话：** 在同一个 run 上重置失败的任务和被它跳过的下游，保留成功的，失败的任务 attempt 加一，计数从保留下来的状态重新算。run 行还是同一行，键 `(workflow_id, scheduled_for)` 不变。

```mermaid
flowchart TD
  A[a 成功 保留] --> C[c 失败 attempt+1]
  B[b 成功 保留] --> D[d 跳过 重置]
  C --> D
  D --> E[e 跳过 重置]
```

```python
def resume(tasks):                              # tasks: id -> {"state", "attempt"}
    for tid, t in tasks.items():
        if t["state"] == "failed":
            t["attempt"] += 1                   # 新 attempt 号：旧 worker 的迟到写入被 fence 拒绝
        if t["state"] in ("failed", "skipped", "cancelled"):
            t["state"] = "pending"              # 成功的任务原样保留，不重跑
    for tid, t in tasks.items():                # 从保留下来的成功状态重算计数，不靠旧值加减
        if t["state"] == "pending":
            t["unmet"] = sum(tasks[p]["state"] != "succeeded" for p in PARENTS[tid])
            if t["unmet"] == 0:
                t["state"] = "ready"
```

测试：`a、b` 成功，`c` 失败，`d、e` 跳过；`resume` 之后 `c` 为 ready 且 attempt 为 2，`a、b` 不动，`d` 的 `unmet` 为 1（等 `c`），`e` 的 `unmet` 为 1（等 `d`）。

**为什么这样：**
- **同一个 run：** run 代表一个时间槽，下游的数据按 `scheduled_for` 存放；开新 run 会被唯一键挡掉，即使放开也会产生两份同一天的结果。
- **重新算，不加减：** 旧的 `unmet`、`bad` 在失败时被改过，按旧值加减容易错一个。从边和各任务的状态一次性重算，永远正确，也是对账器用的同一个函数。
- **成功的不重跑：** 它们的输出还在，不用再付一遍计算和外部调用的成本。要重算的下游自己读上游已提交的输出。
- **fencing：** 失败任务的老 worker 可能还活着，新 attempt 号让它的迟到结果写不进去。

**Staff 层：**
- 另一个操作是「清除某个任务及其全部下游」：用于上游数据修正、成功的任务也要重算。重置它和所有后代，不碰祖先。
- 重跑使用该 run 固定的 DAG 版本；如果修复需要新版本的 DAG，应该开新 generation 的 run，不要混版本。
- 成功任务的输出要保留到重跑窗口结束，输出过期早于重跑窗口，这个功能就失效。
- 重跑次数记在 run 上，指标里区分首次成功和重跑后成功。

<details class="pt" markdown="1"><summary>追问</summary>

- **重跑时 run 的状态怎么转？** `failed → running` 用条件更新，防止两个运维同时点重跑，各重置一次。
- **重跑成功后，已经发出的失败告警怎么办？** 告警按 run 的状态变化触发恢复通知，不能只发失败。

</details>
