---
id: craft-append-only-log-derived-state-7-crash-at-every-step-test
node: craft.patterns.append-only-log-derived-state
type: qa
step: 7
---
## Q
**只追加日志 · 在每个副作用的前后各崩一次，断言每个效果恰好发生一次**｜模式

步骤日志的重放逻辑写完了，手动跑通了一次"崩一次再重启"。怎样写测试，才能证明**无论在哪一步崩**，重启后每个外部效果恰好发生一次、最终结果和不崩时相同？特别是"外部系统已经执行了，日志还没来得及写"这一格怎么办？

## A
**要点。** 崩溃点有两类：效果**之前**（什么都没发生，重启后正常执行）和效果**之后、日志写入之前**（外部已生效，日志里却没有）。第二类无法靠日志避免，只能靠**幂等键**：重启后同一步用同一个键再调一次，外部系统按键去重。测试要把两类都在每一步各跑一遍。

```mermaid
flowchart TD
  A["第 n 个效果"] --> B{"崩在哪？"}
  B -->|"效果之前"| C["外部没生效"]
  B -->|"效果之后"| D["外部已生效"]
  C --> E["重启，执行一次"]
  D --> F["重启，同键去重"]
  E --> G["每个键恰好一次"]
  F --> G
```

```python
import itertools

class World:
    """假的外部系统：按幂等键去重；在第 crash_at 次调用的前或后爆炸。"""
    def __init__(self, crash_at=None, when=None):
        self.applied, self.calls, self.crash_at, self.when = {}, 0, crash_at, when
    def effect(self, key, x):
        self.calls += 1
        boom = self.calls == self.crash_at
        if boom and self.when == "before": raise RuntimeError("crash")
        self.applied.setdefault(key, f"done:{x}")             # 同一个键只生效一次
        if boom and self.when == "after": raise RuntimeError("crash")   # 生效了，但日志没写
        return self.applied[key]

def workflow(world):
    def wf(step):
        a = step("a", lambda k, x: world.effect(k, x), 1)
        b = step("b", lambda k, x: world.effect(k, x), a)
        return step("c", lambda k, x: world.effect(k, x), b)
    return wf

def test_crash_at_every_effect():
    want = Runner({}).run("r", workflow(World()))             # 不崩的基准结果
    for n, when in itertools.product((1, 2, 3), ("before", "after")):
        journal, world = {}, World(n, when)
        try: Runner(journal).run("r", workflow(world))
        except RuntimeError: pass
        world.crash_at = None                                 # 重启：日志还在，不再爆炸
        assert Runner(journal).run("r", workflow(world)) == want
        assert sorted(world.applied) == ["r:0", "r:1", "r:2"], (n, when)   # 每个效果恰好一次
        assert len(journal["r"]) == 3
```

被测的执行器：每步先查日志，有就返回，没有就带着幂等键执行并追加：

```python
class Runner:
    def __init__(self, journal): self.journal = journal
    def run(self, run_id, workflow):
        recs, pos = self.journal.setdefault(run_id, []), 0
        def step(name, fn, *args):
            nonlocal pos
            i, pos = pos, pos + 1
            if i < len(recs): return recs[i]["result"]          # 重放
            result = fn(f"{run_id}:{i}", *args)                  # 键 = run:序号
            recs.append({"name": name, "result": result})
            return result
        return workflow(step)
```

两段代码拼起来在 Python 3.14 上通过。

**它到底证明了什么。**

- **6 种崩法全部通过**。每种的 `World.calls` 都是 4：崩掉的那次也算，重启后重放跳过已记录的步骤。**调用 4 次，生效 3 次**：多出的一次被幂等键吸收。
- **去掉去重它会变红**：把 `setdefault` 换成无条件覆盖并数生效次数，`"after"` 的三种崩法各变成 4 次生效（该是 3 次）。
- **崩溃用异常注入**：同一个进程里能精确控制崩在第几次调用的前后；杀真进程的少量集成测试另验证"日志真的落盘"。
- **幂等键要带步骤序号**：`run:序号`，不是随机数；重启后重新生成的随机键会被外部系统当成新请求。

**没覆盖的：** 日志写入本身是否原子，两个进程同时重放同一个 run（要加锁或租约）；这两件事在存储层测。

<details class="pt" markdown="1"><summary>出处</summary>

幂等键与"效果已发生、记录未写"的窗口：Stripe API 文档 Idempotent requests（同一个 Idempotency-Key 的重试返回第一次的结果）：https://docs.stripe.com/api/idempotent_requests（2026-12-15 读）。测试代码在 Python 3.14 上运行验证。

</details>
