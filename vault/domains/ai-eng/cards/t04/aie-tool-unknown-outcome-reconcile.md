---
id: aie-tool-unknown-outcome-reconcile
node: t04.tool-idempotency-permissions-side-effect
type: qa
step: 3
tags: [考点]
---
## Q
**Tool · 超时不等于失败：支付里的做法怎么搬到 agent 的写工具上**｜考点 · 必会

agent 调用 `create_refund`，请求超时。重试可能退两次款，不重试可能一次也没退。支付系统处理这类问题有成熟办法，搬到 agent 的写工具上要保留哪几个部件？

## A
**一句话：超时的意思是"结果未知"，不是"失败"。** 处理未知结果靠三个部件，缺一个都不能自动重试：

1. **幂等键（idempotency key）：** 同一个业务动作每次调用带同一个 key，provider 见到重复 key 就返回第一次的结果，不再执行；
2. **意图先落库（intent record）：** 调用**之前**先写一行 `intent`，调用之后再更新。崩溃后能看到"发出了请求但没有结果"的行，不会假装它没发生；
3. **对账（reconciliation）：** 状态为 `unknown` 的行，用 provider 的**查询接口**（按 key 或业务 id 查）确认到底发生没有，再把状态改为 ok 或 failed。provider 既不支持幂等又不支持查询时，只能人工处理，不要自动重试。

**状态机：** `intent`（调用前）、`ok`、`failed`（明确失败，可以重做）、`unknown`（超时或崩溃，**先对账再决定**）。

```python
def call_once(ledger, key, do, timeout_exc=TimeoutError):
    row = ledger.get(key)
    if row and row["st"] == "ok":
        return row["result"]                   # 重放：同样的答案，不产生第二次效果
    if row and row["st"] in ("intent", "unknown"):
        raise RuntimeError("outcome unknown: reconcile first")
    ledger[key] = {"st": "intent", "result": None}
    try:
        res = do(key)                          # 把 key 也传给 provider
    except timeout_exc:
        ledger[key]["st"] = "unknown"; raise
    except Exception:
        ledger[key]["st"] = "failed"; raise
    ledger[key] = {"st": "ok", "result": res}
    return res

def reconcile(ledger, lookup):                 # lookup(key) -> provider 记录的结果，没发生过则 None
    for key, row in ledger.items():
        if row["st"] in ("intent", "unknown"):
            seen = lookup(key)
            row["st"], row["result"] = ("ok", seen) if seen is not None else ("failed", None)
```

验证：provider 先记录退款再丢掉回复，第一次调用超时，ledger 里是 `unknown`；第二次调用抛 `outcome unknown: reconcile first`，不会重发；`reconcile` 从 provider 取回退款记录并存下，状态变 `ok`；再调一次返回的是 provider 那条真实记录（`refund_id`、金额），provider 里仍只有一笔退款。

```mermaid
stateDiagram-v2
  [*] --> intent: 调用前写入
  intent --> ok: 收到成功
  intent --> failed: 明确失败
  intent --> unknown: 超时或进程崩溃
  unknown --> ok: 对账查到已执行
  unknown --> failed: 对账查到未执行
  failed --> intent: 允许重做
```

**agent 特有的三点：**
- **重试来源多：** 工具内的重试、工作流引擎重新调度 step、模型自己再调一次。key 必须由业务动作决定且在重试间保持不变（订单号加金额，若允许同一金额再退一次，还要加退款序号，否则合法的第二次部分退款会被当成重复），而不是每次调用随机生成，否则模型的第二次调用拿到新 key，就成了新的退款；
- **把状态告诉模型：** 工具返回 `{"status": "unknown", "next": "call reconcile_refund(key)"}`，而不是一个异常，模型才知道下一步是查而不是重试；
- **对账有两个层次：** 每次调用后立即查（`unknown` 行），以及定时的批量比对（把自己的 ledger 与 provider 的结算文件逐笔核对），后者用来发现连 `unknown` 都没记下的漏洞。

**例外：天然幂等的写**（"把状态设为 X"、按固定 id 覆盖）可以直接重试；发邮件这类不可撤销又不可查询的，不要自动重试，需要人确认。
