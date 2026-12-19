---
id: hi-sdx-fah-vendor-adapter-classify
node: more.fu-async-handler-framework
type: qa
step: 5
---
## Q
**供应商适配器：按状态、正文和行为分类，未知形状不当成功**｜面试题 · 追问

面试官：「供应商的状态码不总是对的：有的错误回 200，有的成功回 500。你怎么让核心代码不被这些坑污染？」

## A
**一句话：** 在适配器里把每个响应归入自己的四类：成功、可重试、永久失败、结果未知。分类看状态码、正文和行为三样，不只看状态码；没见过的形状归「未知」，绝不默认当成功。核心代码只见到这四类。

| 类别 | 动作 | 例子（假设的供应商） |
|---|---|---|
| ok | 记成功 | 200 且正文 `done`；500 但正文 `duplicate`（重试撞上已完成的请求） |
| retry | 按 `Retry-After` 退避重试 | 429；200 但正文 `rate_limited` |
| perm | 不重试，进人工处理 | 400 参数错；正文 `bad_field` |
| unknown | 先按引用号查，再决定 | 超时；5xx；200 加一页 HTML 维护公告 |

```python
from dataclasses import dataclass
OK, RETRY, PERM, UNKNOWN = "ok", "retryable", "permanent", "unknown"
@dataclass
class Resp:
    status: int
    body: dict | None                   # None：正文不是合法 JSON
    retry_after: float | None = None
def classify(r: Resp) -> tuple[str, float | None]:
    b = r.body
    if b is None:                       # 200 加一页 HTML 维护公告：形状不认识
        return UNKNOWN, None
    err = b.get("error")
    if err == "duplicate":              # 重试撞上已完成的请求：对我们是成功
        return OK, None
    if r.status == 429 or err == "rate_limited":      # 状态码对不对都认正文
        return RETRY, r.retry_after or 1.0
    if r.status >= 500 or err in {"busy", "timeout"}:
        return UNKNOWN, None            # 5xx 不保证没生效：先查再试
    if err or r.status >= 400:
        return PERM, None
    if b.get("status") == "done":
        return OK, None
    return UNKNOWN, None                # 其余形状绝不当成功
```

**Staff 层：**
- 「未知」是第一等的类别：超时可能副作用已经生效。做法是先落一条 pending 行，按同一个幂等键重发，或按引用号查询，再对账。
- 分类表是数据，不是散落的 `if`：供应商改了正文格式，只改适配器一处。
- 适配器同时发这个供应商的指标：各类别的计数、延迟分位、熔断状态；分类错一次，在图上就是「未知」占比异常。

<details class="pt" markdown="1"><summary>追问</summary>

- **「500 但其实成功」怎么知道？** 观察得来：对着供应商沙箱和历史日志验证每个分类规则，规则里写明是哪个供应商的哪种行为；不能验证的，一律归未知。
- **适配器放哪一层？** 供应商一侧、核心之外，核心只依赖「四类结果」这个自己定义的接口，换供应商不动核心。
</details>
