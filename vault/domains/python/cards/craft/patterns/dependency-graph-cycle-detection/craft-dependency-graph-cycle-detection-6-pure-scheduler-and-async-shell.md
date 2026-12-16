---
id: craft-dependency-graph-cycle-detection-6-pure-scheduler-and-async-shell
node: craft.patterns.dependency-graph-cycle-detection
type: qa
step: 6
---
## Q
**依赖图与环检测 · 并发执行依赖任务：把"现在谁能跑"写成纯状态的调度器**｜模式

一批任务有依赖（d 依赖 b 和 c，b、c 依赖 a），要并发执行；某个任务失败时，只有依赖它的任务该被取消，不相干的继续。把"选下一个能跑的任务"、`asyncio.create_task`、失败处理全写在一个协程里，测试要靠 `sleep` 去赌谁先完成。怎么拆，才能不用线程就测完所有顺序？

## A
**要点。** 调度器是纯状态机（一个小的可变对象，所有迁移都在它自己的方法里），只回答"现在哪些任务可以开始"和"某个任务失败后哪些要跳过"，不碰线程、事件循环或睡眠。测试是普通同步函数，可以构造任何完成顺序。

```mermaid
flowchart TD
  A["pending"] -->|"依赖全 done"| B["ready"]
  B -->|"start"| C["running"]
  C -->|"succeed"| D["done"]
  C -->|"fail"| E["failed"]
  E -->|"传递依赖者"| F["skipped"]
```

```python
class Scheduler:
    """纯状态：不碰线程、不碰事件循环、不睡觉。"""
    def __init__(self, deps):                                  # deps[x] = x 依赖的任务
        self.deps = {k: set(v) for k, v in deps.items()}
        for k, v in self.deps.items():
            if v - self.deps.keys(): raise ValueError(f"{k} depends on unknown {sorted(v - self.deps.keys())}")
        self.state = {k: "pending" for k in deps}
    def ready(self):                                           # 依赖全部 done 的 pending 任务
        return [k for k, s in self.state.items()
                if s == "pending" and all(self.state[d] == "done" for d in self.deps[k])]
    def start(self, k): self.state[k] = "running"
    def succeed(self, k): self.state[k] = "done"
    def fail(self, k):
        self.state[k] = "failed"
        skipped, changed = [], True
        while changed:                                         # 传递地跳过依赖者，别的不动
            changed = False
            for x, s in self.state.items():
                if s == "pending" and any(self.state[d] in ("failed", "skipped") for d in self.deps[x]):
                    self.state[x] = "skipped"; skipped.append(x); changed = True
        return skipped
    def finished(self): return all(s in ("done", "failed", "skipped") for s in self.state.values())
```

测试：调度器用同步测试，构造任意完成顺序：

```python
def test_scheduler():
    s = Scheduler({"a": [], "b": ["a"], "c": ["a"], "d": ["b", "c"], "e": []})
    assert sorted(s.ready()) == ["a", "e"]
    s.start("a"); s.succeed("a")
    assert sorted(s.ready()) == ["b", "c", "e"]
    s.start("b"); s.start("c"); s.succeed("c")
    assert "d" not in s.ready()                                # b 还没完
    s.fail("b")
    assert s.state["d"] == "skipped" and s.state["e"] == "pending"   # 只取消依赖者，e 不受影响
    s.start("e"); s.succeed("e"); assert s.finished()
```


- **顺序可控**：真实任务谁先完成取决于调度；这里 `succeed("c")` 先于 `fail("b")` 就是想要的任何顺序，不用 `sleep` 去赌。
- **失败只波及依赖者**：`fail` 沿"依赖了失败或已跳过的任务"传递；`e` 与 `b` 无关，仍然是 `pending` 并最终完成。"一个失败全部取消"在这里是错的。
- **构造时校验依赖名**（拼错的名字报 `ValueError`，不是裸 `KeyError`）；**环不在这里检测**：环里的任务永远不会 `ready`，运行前先用拓扑排序报出具体的环，再启动外壳。
- **`ready()` 每次扫描全部任务**，O(任务数)；任务上万时改成维护入度计数，完成时给依赖者减一。
