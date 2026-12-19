---
id: problems-backend-drills-outbox-relay
node: problems.backend-drills.outbox-relay
type: qa
step: 1
---
## Q
实现发件箱中继和幂等消费者：下单和写发件箱行在同一个事务里，中继把没发过的行发布出去再标记已发，消费者把同一条消息的重复投递只当一次处理。要证明什么，测试怎么写？

## A
**中继是至少一次：发布之后、标记之前崩溃，重启就会再发一次。所以去重在消费者：记录消息号和业务效果放进同一个事务。**

```mermaid
flowchart TD
    A[下单加发件箱行 同一事务] --> B[中继读未发的行]
    B --> C[发布到 broker]
    C -->|崩溃| D[行仍是未发]
    D --> B
    C --> E[标记已发]
    C --> F[消费者按消息号去重]
```

```python
def relay(db, broker, crash_after_publish=False):
    for mid, payload in db.execute("select id, payload from outbox where sent = 0 order by id").fetchall():
        broker.append((mid, payload))            # 先发布……
        if crash_after_publish: raise RuntimeError("crash")    # ……崩在标记之前：下次会再发一次
        db.execute("update outbox set sent = 1 where id = ?", (mid,))

def consume(db, mid, item):                      # 去重记录和业务效果同一个事务：要么都做要么都不做
    db.execute("begin")
    if db.execute("insert or ignore into seen values (?)", (mid,)).rowcount:
        db.execute("insert into stock values (?, 1) on conflict(item) do update set n = n + 1", (item,))
    db.execute("commit")
```

三个测试：

- **中继崩溃**：下一单，`crash_after_publish=True` 调用中继抛错；重启后再调用，`broker` 里同一条消息有两份 `[(1, "pen"), (1, "pen")]`；消费者依次处理两份，库存只加了 1
- **原子性**：下单事务回滚，发件箱里没有行。"订单有了但消息永远发不出"和"消息发了订单却没有"都不会出现
- **对照**：没有 `seen` 表的消费者，同一条消息处理两次库存是 2

**为什么去重记录要和业务效果同事务：** 先记 `seen` 再做业务，中间崩溃，消息被当作已处理但业务没做；先做业务再记 `seen`，崩溃后重投会把业务再做一遍。一个事务里同成败，才不丢不重。

**坑：** 以为发件箱给的是恰好一次。它只把"业务写"和"消息要发"绑定成原子，发出去是至少一次，恰好一次的效果要靠消费者幂等。

<details class="pt" markdown="1"><summary>追问</summary>

- 多个中继实例会怎样？同一行被两个实例各发一次，重复更多，消费者去重照样兜住；想减少重复，用租约或 `SKIP LOCKED` 领行
- 消费者的外部副作用（发邮件）怎么办？去重表管不到外部，要给对方的幂等键，键由消息号决定

</details>

**知识点：** 事务性发件箱（Transactional Outbox）、至少一次（At-Least-Once）、幂等消费者（Idempotent Consumer）
