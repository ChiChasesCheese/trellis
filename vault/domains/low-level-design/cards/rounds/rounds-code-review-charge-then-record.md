---
id: rounds-code-review-charge-then-record
node: rounds.code-review
type: qa
step: 1
---
## Q
评审题：有一个函数先调外部支付服务扣款，再把一条记录写进我们自己的数据库。"这段代码有什么问题？"你怎么在一分钟内说完，每条发现配什么测试？

## A
**先说"两步之间崩了会怎样"，再给改法：先落一行带幂等键的 pending，用同一个键调用对方，超时当未知，对账兜底。**

```python
def charge_bad(db, provider, order_id, cents):
    provider.charge(order_id, cents)                  # 1. 外部调用
    db.execute("INSERT INTO payments(order_id, cents, state) VALUES (?,?,'paid')", (order_id, cents))
    db.commit()                                       # 2. 崩在这里：钱扣了，没有记录
```

按这个顺序说：

1. **两步之间会崩**：进程崩溃、数据库不可用，都会留下"扣了款但没有记录"；超时更糟，结果是未知，不是失败
2. **重试会重复扣款**：调用方看到超时就重试，如果第一次其实成功了，用户被扣两次
3. **改法**：先写一行 `pending` 并提交，行上有由订单号决定的唯一键（不含尝试次数）；再用这个键调用对方，对方按键去重；成功后把行改成 `paid` 并存对方的交易号
4. **超时不重试，先查**：保持 `pending`，用同一个键向对方查询，再决定；定时对账任务扫描卡住的 `pending`
5. **不要"两个都放进一个事务"**：数据库事务罩不住外部服务，事务里发 HTTP 还会占着连接和行锁
6. **别的消息用发件箱**：关于这笔扣款的通知和订单状态变化，和 `paid` 在同一个事务里写进发件箱表；扣了款但本地无法记录时靠退款补偿

```mermaid
flowchart TD
    A[写 pending 和键] --> B[提交]
    B --> C[用同键调用对方]
    C -->|成功| D[改成 paid]
    C -->|超时| E[保持 pending]
    E --> F[对账按键查询]
    F --> D
```

```python
def charge(db, provider, order_id, cents):
    key = f"order-{order_id}"                         # 由订单号决定，不含尝试次数
    try:                                              # 先落 pending；唯一键挡住第二个请求
        db.execute("INSERT INTO payments(order_id, cents, state, idem_key) VALUES (?,?,'pending',?)",
                   (order_id, cents, key))
        db.commit()                                   # 提交后才发 HTTP：事务里不放外部调用
    except sqlite3.IntegrityError:
        pass                                          # 已有一行：这是重试或崩溃后的恢复
    state, = db.execute("SELECT state FROM payments WHERE order_id=?", (order_id,)).fetchone()
    if state == "paid":
        return "paid"
    try:
        pid = provider.charge(key, cents)             # 同一个键：对方去重
    except ProviderTimeout:
        return "unknown"                              # 超时不是失败：留着 pending，交给对账
    db.execute("UPDATE payments SET state='paid', provider_id=? WHERE order_id=?", (pid, order_id))
    db.commit()
    return "paid"
```

对账任务只做一件事：按键查，不重新扣。

```python
def reconcile(db, provider):                        # 定时任务：扫卡住的 pending
    rows = db.execute("SELECT order_id, idem_key FROM payments WHERE state='pending'").fetchall()
    for oid, key in rows:
        pid = provider.lookup(key)                  # 按键向对方查
        if pid:                                     # 对方有记录才改；没有就留着下轮再查
            db.execute("UPDATE payments SET state='paid', provider_id=? WHERE order_id=?", (pid, oid))
    db.commit()
```

每条发现一个测试：崩溃那条，用会失败的数据库证明钱已扣而没有行；超时那条，第一次对方扣了但抛超时，第二次调用返回 `paid` 且对方只有一笔；对账那条，卡住的 `pending` 运行一次后变 `paid`；重复那条，`paid` 之后再调用，对方的调用次数仍是 1。

<details class="pt" markdown="1"><summary>追问</summary>

- 键为什么不能带尝试次数？重试换了键，对方认不出是同一笔
- 怎么说"没覆盖到的"？"对方不支持幂等键时，自动重试不安全，要转人工对账；我只写了单进程的测试，没有压测并发的两个请求"
- 防止同一订单并发调用对方：`order_id` 的主键让第二个插入失败；读到 `pending` 的请求可以用同一个键再调（对方去重所以安全）；对方不支持键时必须先查再决定

</details>

**知识点：** 代码评审（Code Review）、幂等与重试（Idempotency）、外部调用与事务边界（Transaction Boundaries）
