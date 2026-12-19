---
id: hi-sdx-fu-workflow-scheduler-unmet-counter
node: more.fu-workflow-scheduler
type: qa
step: 2
tags: [面试题]
---
## Q
**DAG 就绪 · `unmet` 计数与事务**｜面试题 · 必会

面试官：「一个任务的上游全部完成才能跑。你的调度器怎么在数据库里发现哪些任务就绪了？上万个任务的 DAG 每完成一个就全表扫一遍行不行？」

## A
**一句话：** 每个 `task_run` 存 `unmet`（还没到终态的上游个数）。上游到终态时，在**同一个事务**里给每个下游减一；减到 0 才翻成就绪。同时记 `bad`（没成功的上游个数），减到 0 时用它决定就绪还是跳过。成本是出度，不是任务总数。

算一下：1 万个任务的 DAG，每次完成都扫全部任务是 10,000 × 10,000 = 10^8 次检查；计数法平均出度 2，只要 10,000 × 2 = 2 × 10^4 次更新，差 5,000 倍。

```python
def finish(run, tid, outcome):                  # outcome: succeeded | failed
    with db:                                    # 一个事务：本任务终态 + 下游计数
        n = db.execute("update t set state=? where run=? and id=? and state='running'",
                       (outcome, run, tid)).rowcount
        if n: release(run, tid, outcome != "succeeded")   # 0 行 = 重复上报，什么都不减

def release(run, tid, bad):                     # 父任务到终态：给每个子任务减一
    for c in CHILDREN[tid]:                     # 子任务来自 run 固定的那个版本
        db.execute("update t set unmet=unmet-1, bad=bad+? where run=? and id=?", (bad, run, c))
        if db.execute("update t set state='ready' where run=? and id=? "
                      "and unmet=0 and bad=0 and state='pending'", (run, c)).rowcount:
            continue                            # 条件更新：两个父任务同时完成，只有一个能翻转
        if db.execute("update t set state='skipped' where run=? and id=? "
                      "and unmet=0 and bad>0 and state='pending'", (run, c)).rowcount:
            release(run, c, 1)                  # 跳过也是终态，继续传给它的子任务
```

**Staff 层：**
- 计数是缓存，真相是边和各任务的状态。对账器可以定期按 `unmet = 未到终态的上游数` 重算并修正漂移。
- 就绪由完成事件触发，不是时间触发；调度器要有两种发现机制：到点的 run 靠 `next_fire_at` 轮询，下游靠计数。
- 入库前去掉重复的边：同一条边写两次，`unmet` 会比实际上游数大，下游永远等不到。

<details class="pt" markdown="1"><summary>追问</summary>

- **失败上游算不算减一？** 算，失败和跳过也是终态，同样减一；`bad` 记录有几个上游没成功，减到 0 时由策略决定下游是就绪还是跳过。
- **扇出很大（一个任务 5 万个下游）？** 一个事务更新 5 万行会长时间持锁；分批提交，每批翻转的就绪任务各自可见，别的任务可以先开始。

</details>
