---
id: craft-append-only-log-derived-state-6-step-journal-replay
node: craft.patterns.append-only-log-derived-state
type: qa
step: 6
---
## Q
**只追加日志 · 用步骤日志让崩溃后的流程从断点继续，并发现代码改过**｜模式

一个流程有三步：扣款、发邮件、发货。进程在第二步之后崩了，重启后不能再扣一次款。把"做到哪一步"存进数据库一个整数 `done=2` 够不够？怎样用一条只追加的步骤日志（journal）做到重启后从断点继续，而且当流程代码和日志对不上时大声失败？

## A
**要点。** 整数只告诉你"做了几步"，不告诉你**每步的结果**：第三步要用第一步的返回值（订单号），重启后拿不到。所以日志里每一步存一条记录 `(序号, 名字, 输入摘要, 结果)`，且是只追加的事实；"现在做到哪"是从日志**算出来**的派生状态。重启时用同一份流程代码**重放**：已有记录的步骤直接返回存好的结果，不执行；第一个没有记录的步骤才真正执行并追加记录。

```mermaid
flowchart TD
  A["workflow 调 step"] --> B{"日志有第 i 条？"}
  B -->|"有"| C{"名字与摘要一致？"}
  C -->|"一致"| D["返回存好的结果"]
  C -->|"不一致"| E["抛 NonDeterminism"]
  B -->|"没有"| F["带幂等键执行"]
  F --> G["追加记录"]
```

```python
import hashlib, json

class NonDeterminism(Exception): ...
def digest(x): return hashlib.sha256(json.dumps(x, sort_keys=True).encode()).hexdigest()[:8]
def clone(x): return json.loads(json.dumps(x))                # 存取都取副本，且强制可序列化

class Runner:
    def __init__(self, journal): self.journal = journal       # run_id -> [记录]
    def run(self, run_id, workflow):
        recs, pos = self.journal.setdefault(run_id, []), 0
        def step(name, fn, *args):
            nonlocal pos
            i, pos = pos, pos + 1
            h = digest(args)
            if i < len(recs):                                 # 重放：不执行，直接返回
                if (recs[i]["name"], recs[i]["h"]) != (name, h):
                    raise NonDeterminism(f"step {i}: journal has {recs[i]['name']}, code called {name}")
                return clone(recs[i]["result"])
            result = clone(fn(f"{run_id}:{i}", *args))        # 副作用拿到幂等键 run:序号
            recs.append({"name": name, "h": h, "result": result})
            return clone(result)
        out = workflow(step)
        if pos < len(recs):                                   # 代码比日志少调用了
            raise NonDeterminism(f"code made {pos} calls, journal has {len(recs)}")
        return out
```

三种对不上，外加返回值被改：

```python
j = {}
Runner(j).run("r", lambda step: step("charge", lambda k, x: {"items": [x]}, 1))
def edit(step): step("charge", lambda k, x: 0, 1)["items"].append(2)    # 改了返回的副本
for wf in (lambda s: s("refund", lambda k, x: 0, 1), lambda s: s("charge", lambda k, x: 0, 999), lambda s: None, edit):
    try: Runner(j).run("r", wf)
    except NonDeterminism as e: print(e)
print(j["r"][0]["result"])
```

实际输出：

```
step 0: journal has charge, code called refund
step 0: journal has charge, code called charge
code made 0 calls, journal has 1
{'items': [1]}
```

**为什么这样设计。**

- **键是（run id，步骤序号）**；名字和输入摘要只用来**校验**：同名步骤可在循环里多次调用，靠序号区分。
- **非确定性（non-determinism）检测**：重放要求流程代码每次按同一个顺序、用同样的输入调用 `step`。改名、插入新步骤、或用 `if random() < 0.5` 决定调不调某一步，日志第 i 条就和代码第 i 次调用对不上。不检测，重放会把"退款"位置返回成"扣款"的结果，悄悄继续。
- **第二行**说明为什么存输入摘要：名字没变、参数改了，也算对不上；**第三行**是代码比日志少调用：不检查的话重放悄悄结束，日志里多出的记录没人认领。
- **结果必须可序列化，且取副本**：`clone` 让存和取都走 JSON 往返，流程代码改返回值（最后一行）改不到日志；摘要同样用 `json.dumps`，不可序列化的参数会在步骤执行前报 `TypeError`。
- **步骤之间的代码必须确定**：时间、随机数、环境变量都包成 `step`，值进日志。

**代价。** 重放要把每一步的结果都读回来，日志长了重启变慢，所以长流程要定期做检查点（把派生状态存下来，从检查点之后重放）。改流程代码也要有迁移办法：版本号或者"旧运行用旧代码跑完"。

<details class="pt" markdown="1"><summary>出处</summary>

重放与非确定性检测的做法对照 Temporal 文档 Workflows（事件历史、重放与确定性要求）：https://docs.temporal.io/workflows（2026-12-15 读）。示例代码在 Python 3.14 上运行验证。

</details>
