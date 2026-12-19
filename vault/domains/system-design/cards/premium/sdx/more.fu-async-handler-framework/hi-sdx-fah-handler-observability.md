---
id: hi-sdx-fah-handler-observability
node: more.fu-async-handler-framework
type: qa
step: 3
---
## Q
**默认可观测：框架替每个 handler 发信号，仪表盘先于第一个端点**｜面试题 · 追问

面试官：「系统看不见哪些操作在途、哪些部分成功、哪些悄悄失败了。你先建什么？怎么保证每个新 handler 都有观测，而不是靠大家自觉？」

## A
**一句话：** 观测写进基类，不写进 handler：入口只有一个 `run`，它负责设置上下文 id、计时、把每次执行记成一行结构化日志；仪表盘在第一个端点上线之前就建好，之后每个新 handler 自动出现在上面。

```mermaid
flowchart TD
  A[run 设置上下文 id] --> B[execute 业务逻辑]
  B --> C[记结果 耗时 重试]
  C --> D[一行结构化日志]
  D --> E[仪表盘]
  D --> F[告警]
```

```python
import contextvars, time
ctx: contextvars.ContextVar[dict] = contextvars.ContextVar("ctx", default={})
lines: list[dict] = []
def emit(**fields) -> None:
    lines.append({**ctx.get(), **fields})         # 每一行自动带上 id，调用处不用记得传
class Handler:
    name = "base"
    def execute(self, event: dict) -> tuple[str, str]:
        raise NotImplementedError
    def run(self, event: dict, attempt: int = 1) -> tuple[str, str]:
        ctx.set({"handler": self.name, "job": event["job"],
                 "company": event["company"], "attempt": attempt})
        t0 = time.perf_counter()
        try:
            res = self.execute(event)
        except Exception as e:                    # 逃出来的异常也记成一次结果
            res = ("fail", type(e).__name__)
        emit(outcome=res[0], detail=res[1], ms=round((time.perf_counter() - t0) * 1000))
        return res
class Kyc(Handler):
    name = "kyc"
    def execute(self, event: dict) -> tuple[str, str]:
        raise TimeoutError("vendor")
Kyc().run({"job": "j1", "company": "c9"}, attempt=2)
print(lines[0])
```

实际输出：`{'handler': 'kyc', 'job': 'j1', 'company': 'c9', 'attempt': 2, 'outcome': 'fail', 'detail': 'TimeoutError', 'ms': 0}`

**仪表盘要回答三个问题：**
1. **在途：** 每种 handler 此刻有多少个 `running`，最老的一个已经多久（最老年龄比平均值先报警）。
2. **部分成功：** 一个 job 下各步骤的结果并排，哪一步是 `ok`、哪一步停在 `fail`。
3. **悄悄失败：** 按 `detail`（异常类或供应商分类）分组的失败数，以及 `skip` 占比的突变。

**Staff 层：**
- 每行带 job、company 这类业务 id 而不只是 trace id：运维手里只有一个合同号时能直接搜到整条链。一家公开了重写过程的公司（2026-05）的基类对每个 handler 发出结果、耗时和重试历史，并给每行日志盖上 job、contractor、company 的 id，内部仪表盘在第一个端点上线前就建好。
- 指标按 handler 名分组，基数是 handler 数乘以结果类，很小；不要把 job id 放进指标标签，放在日志里。
- 重试次数 `attempt` 在每行里，所以「第三次才成功」的 handler 和一次成功的在图上分得开，前者是供应商变差的先兆。

<details class="pt" markdown="1"><summary>追问</summary>

- **为什么不让每个 handler 自己打日志？** 总有一个忘了；框架做就是结构性保证，新 handler 的第一次执行就在图上。
- **异常逃出 `execute` 怎么办？** `run` 捕获并记成 `fail`，异常类名进 `detail`；不能让一次崩溃变成没有记录的消失。
</details>
