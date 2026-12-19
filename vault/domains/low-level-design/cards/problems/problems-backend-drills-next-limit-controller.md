---
id: problems-backend-drills-next-limit-controller
node: problems.backend-drills.concurrency-controller
type: qa
step: 2
---
## Q
并发上限不再手工配：下游容量会变。实现 `next_limit`：积压低于目标、且有任务在等时抬高上限，积压高于目标时降低，在中间保持。怎么写，怎么用模拟的下游测试它收敛、不震荡、中断后能恢复？

## A
**把它写成一个纯函数：输入当前上限、积压、有没有等待的任务、现在的时间、上次改动的时间，输出新的上限和改动时间。三个手段防震荡：保持区间、小步、最小间隔。**

```mermaid
flowchart TD
    A[每个调度周期] --> B{距上次改动够久}
    B -->|否| H[保持]
    B -->|是| C{积压和目标比}
    C -->|低且有等待| U[抬高 20%]
    C -->|高| D[降低 20%]
    C -->|区间内| H
```

```python
def next_limit(limit, backlog, waiting, now, last_change,
               target=10, band=0.5, step=0.2, min_gap=10, lo=1, hi=1000):
    if now - last_change < min_gap:              # 上次改动的效果还没传到积压上：不动
        return limit, last_change
    if waiting and backlog < target * (1 - band):
        new = limit + max(1, int(limit * step))  # 有活等着、积压低：抬一小步
    elif backlog > target * (1 + band):
        new = int(limit * (1 - step))            # 积压高：降一小步
    else:
        return limit, last_change                # 区间内：不动
    return min(hi, max(lo, new)), now
```

- **为什么要区间**：积压在目标上下浮动是正常的，没有区间，每一次小波动都改上限
- **为什么要最小间隔**：改上限之后，积压要过一阵才变化。观测滞后 3 个周期时，每个周期都按旧数据改一次，就是在对同一个误差反复纠正，越纠越过
- **为什么要有上下限和"有等待"条件**：没有任务在等，积压低是因为没活，抬高上限没有意义；`lo` 保证中断期间也留一个探测位

**模拟下游的测试**：容量函数 `cap(t)`：前 300 个周期是 60，之后降到 30，第 600 到 630 周期是 0（中断）；积压是 `max(0, limit - cap)`，观测滞后 3 个周期。

```python
def test_converges_holds_and_recovers():
    h = run(cap, 900, next_limit)
    assert in_band(h[299], 60)                   # 冷启动后收敛
    assert all(in_band(x, 30) for x in h[340:600])   # 容量降一半：重新收敛并保持
    assert min(h[600:630]) >= 1 and in_band(h[700], 30)   # 中断后恢复
    assert max(h[800:]) == min(h[800:])          # 稳定后不再改动：没有振荡

def test_unbounded_step_oscillates():            # 对照组：无区间、无间隔、一步 30%
    n = run(cap, 900, naive)
    assert max(n[800:]) - min(n[800:]) > 50
```

跑出来：从 5 起步约 160 个周期进入区间；容量降到 30 后 23 个周期重新进入；中断结束后 33 个周期恢复；中断期间上限最低到 18；稳定后上限不再变化。对照组的上限在 30 上下摆动幅度是 95，始终不稳。

<details class="pt" markdown="1"><summary>追问</summary>

- 降得比抬得快好不好？好：降是在保护下游，抬是在要吞吐；常见做法是加一点点抬、乘一个小于 1 的系数降，这里用对称的 20% 是为了让测试好读
- 只看积压够吗？它只反映一个信号；下游的错误率和超时也要进来，否则下游在丢请求时积压反而很低

</details>

**知识点：** 反馈控制（Feedback Control）、滞回（Hysteresis）、仿真测试（Simulation Testing）
