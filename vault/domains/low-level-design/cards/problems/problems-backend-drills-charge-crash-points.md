---
id: problems-backend-drills-charge-crash-points
node: problems.backend-drills.idempotency-lease
type: qa
step: 2
---
## Q
实现"先落库再调用"的扣款：先写一行带幂等键的 `pending`，再调支付方，最后改成 `paid`，另有对账任务处理卡住的行。怎么用测试证明它在每个崩溃点都不会多扣、不会漏记？

## A
**写一个会按指令出故障的假支付方，对每两个步骤之间的崩溃点各写一个测试。**

```mermaid
flowchart TD
    A[写 pending 并提交] -->|崩溃点 1| B[调用支付方]
    B -->|崩溃点 2| C[改成 paid]
    B -->|超时| D[保持 pending]
    D --> E[对账按键查询]
    E --> C
```

| 场景 | 崩在哪里，此刻状态 | 重试或对账后 |
|---|---|---|
| 点一 | 写完 pending，没调支付方：对方 0 笔，库里 `pending` | 重试调用一次，`paid` |
| 点二 | 支付方已扣款，没记账：对方 1 笔，库里 `pending` | 重试用同一个键，对方仍然 1 笔 |
| 超时 | 支付方扣款但回包超时：对方 1 笔，函数返回 `unknown` | 对账按键查到交易号，改 `paid` |
| 重复 | 已是 `paid` 再调一次：对方 1 笔 | 不再调用对方 |

```python
class Provider:                                   # 按键去重的假支付方，可注入故障
    def __init__(self): self.paid, self.calls, self.mode = {}, 0, None
    def charge(self, key, cents):
        self.calls += 1
        self.paid.setdefault(key, f"tx-{len(self.paid) + 1}")   # 同键只扣一次
        if self.mode == "timeout_after_charge":
            self.mode = None; raise TimeoutError  # 对方已扣款，回包丢了
        return self.paid[key]

@pytest.mark.parametrize("crash_at,calls", [("after_pending", 0), ("after_provider", 1)])
def test_crash_then_retry_one_charge(crash_at, calls):
    db, prov = setup(), Provider()
    with pytest.raises(Crash): charge(db, prov, "o1", 500, crash_at)
    assert prov.calls == calls and state(db) == [("pending",)]
    assert charge(db, prov, "o1", 500) == "paid"
    assert len(prov.paid) == 1                    # 同一个键：对方只有一笔
```

- **坑：** 把调支付方放在数据库事务里。事务回滚不了对方的扣款，还会让连接和行锁一直占着，等对方的网络超时
- **键由订单号决定，不含尝试次数**：带次数的键，每次重试在对方看来都是新的一笔
- **对账只查不扣**：测试里断言对账之后 `prov.calls` 没有增加；对方查不到的 `pending` 保持原样，留给下一轮
- **超时返回 `unknown`，不是失败**：函数不能在这里重试或改成失败，对方可能已经扣了

<details class="pt" markdown="1"><summary>追问</summary>

- `pending` 卡了很久对方也查不到，怎么办？可能是第一次调用没到对方；用同一个键再调一次是安全的，对方去重
- 对方不支持幂等键呢？自动重试不安全：超时的订单只能查询或转人工，这个测试里的"重试后仍然 1 笔"没法成立

</details>

**知识点：** 故障注入（Fault Injection）、外部调用与事务边界（Transaction Boundaries）、对账（Reconciliation）
