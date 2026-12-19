---
id: hi-sdx-fah-handler-contract-code
node: more.fu-async-handler-framework
type: qa
step: 2
---
## Q
**Handler 契约：`should_execute` 加带类型的结果，并发投递怎么关门**｜面试题 · 必会

面试官：「把你说的 handler 基类写出来。两个相同的投递同时到达时，怎么证明只执行了一次？」

## A
**一句话：** 基类把流程写死（认领、执行、记录结果），子类只写 `execute`；认领是一条带唯一键的 `INSERT`，并发的两个投递由数据库裁决谁赢。

```python
import sqlite3
from dataclasses import dataclass
@dataclass(frozen=True)
class Result:
    kind: str                          # "ok" | "fail" | "skip"
    retry_in: float | None = None      # 重试时间随结果走
class Handler:
    def __init__(self, path: str) -> None:
        self.db = sqlite3.connect(path, timeout=5)   # 每个线程自己的连接
    def execute(self, event: dict) -> Result:        # 子类只写这一个
        raise NotImplementedError
    def should_execute(self, key: str) -> bool:
        cur = self.db.execute(                       # 认领：唯一键裁决，不是先读后做
            "INSERT INTO effect(k, state) VALUES (?, 'running') "
            "ON CONFLICT(k) DO NOTHING", (key,))
        self.db.commit()
        return cur.rowcount == 1
    def handle(self, key: str, event: dict) -> Result:
        if not self.should_execute(key):
            return Result("skip")                    # 重复投递：什么都不做
        res = self.execute(event)
        sql = ("UPDATE effect SET state='done' WHERE k=?" if res.kind == "ok"
               else "DELETE FROM effect WHERE k=?")  # 失败：放开键，下次重试才认领得到
        self.db.execute(sql, (key,)); self.db.commit()
        return res
```

两个线程用同一个键同时投递，实际输出（`calls` 记录真正的副作用）：

```python
import os, tempfile, threading
calls: list[str] = []
class Pay(Handler):
    def execute(self, event: dict) -> Result:
        calls.append(event["order"]); return Result("ok")   # 真正的副作用

path = os.path.join(tempfile.mkdtemp(), "h.db")
sqlite3.connect(path).execute("CREATE TABLE effect(k TEXT PRIMARY KEY, state TEXT)").connection.commit()
out: list[str] = []; gate = threading.Barrier(2)
def deliver() -> None:
    h = Pay(path); gate.wait()                       # 两个投递同时到
    out.append(h.handle("pay:o7", {"order": "o7"}).kind)
ts = [threading.Thread(target=deliver) for _ in range(2)]
[t.start() for t in ts]; [t.join() for t in ts]
print(sorted(out), len(calls))                       # ['ok', 'skip'] 1
```

**Staff 层：**
- `should_execute` 在这里不是只读检查而是认领：只读的 `SELECT` 版本是竞态，两个都读到空。
- `fail` 删除认领行，让重试能再次进来；`retry_in` 交给调度器，handler 体内没有 `sleep` 和循环。
- 崩在 `running` 的行要靠租约过期回收；进程在 `execute` 之后、`UPDATE` 之前被杀，重试时副作用会再执行一次，所以对外调用还要带供应商侧的幂等键。
- 业务拒绝（余额不足）返回 `ok` 并存下结果，还是返回 `fail`：拒绝是确定的终态，重试不会改变，不该进重试队列。

<details class="pt" markdown="1"><summary>追问</summary>

- **同键不同输入怎么办？** 认领行里再存请求指纹，重放时比较；不同就返回错误，不执行。
- **`skip` 时调用方要结果怎么办？** 认领行存结果，`skip` 的一方读出已存结果返回；拥有者还没写完就等或返回「处理中」。
</details>
