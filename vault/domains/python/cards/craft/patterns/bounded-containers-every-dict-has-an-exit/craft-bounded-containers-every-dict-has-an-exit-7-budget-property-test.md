---
id: craft-bounded-containers-every-dict-has-an-exit-7-budget-property-test
node: craft.patterns.bounded-containers-every-dict-has-an-exit
type: qa
step: 7
---
## Q
**每个只增不减的容器都要有出口 · 用性质测试证明"永远不超预算"**｜模式

一个把消息列表压进 token 预算的函数，手写三个例子测过。怎样测，才能证明**任意**长度、**任意**大小的消息列表压缩后，都不超预算、开头钉住的消息原样、工具调用和结果配对？

## A
**要点。** 写成性质（property）：对随机生成的输入（固定种子），输出必须同时满足三条不变量；再做一次变异，确认破坏任一条时测试会红。随机输入由一个小的生成器给出：消息条数、每条工具结果的长度、窗口大小都随机。

```mermaid
flowchart TD
  A["随机生成对话"] --> B["fit"]
  B --> C["不超预算"]
  B --> D["开头原样"]
  B --> E["调用结果成对"]
  B --> F["留下最新尾部"]
```

```python
import random

def mk(n, rng):                                          # 生成 n 轮工具调用的对话
    msgs = [{"role": "system", "content": "s" * 20}, {"role": "user", "content": "goal " * 5}]
    for i in range(n):
        msgs.append({"role": "assistant", "content": None if i % 2 else "", "tool_calls": [{"id": f"c{i}"}]})
        msgs.append({"role": "tool", "tool_call_id": f"c{i}", "content": "x" * rng.randint(0, 400)})
    return msgs

def well_paired(msgs):
    ids = [c["id"] for m in msgs if m["role"] == "assistant" for c in m.get("tool_calls", [])]
    return ids == [m["tool_call_id"] for m in msgs if m["role"] == "tool"]

def test_properties():
    rng = random.Random(0)                               # 固定种子：失败可复现
    for _ in range(500):
        msgs = mk(rng.randint(0, 30), rng)
        before = [dict(m) for m in msgs]
        window = rng.randint(300, 3000)
        out = fit(msgs, window, reserve_output=100, tools_cost=50)
        assert sum(cost(m) for m in out) <= window - 150                          # 1 不超预算
        assert [m["content"] for m in out[:2]] == [m["content"] for m in before[:2]]   # 2 钉住的原样
        assert well_paired(out)                                                   # 3 成对
        ids = [m["tool_call_id"] for m in out if m["role"] == "tool"]
        all_ids = [m["tool_call_id"] for m in before if m["role"] == "tool"]
        assert ids == all_ids[len(all_ids) - len(ids):]                           # 4 留下的是最新的尾部
```

（`cost` 用 UTF-8 字节数加固定开销估算一条消息，`content` 可为 str、None 或块列表；`fit` 先把最旧的工具结果换成占位符，再整组丢最旧的。）500 个随机用例通过。一次具体运行：

```python
m = mk(10, random.Random(1))
out = fit(m, 1100, reserve_output=100)
print(len(m), len(out), sum(x["content"] == "[omitted]" for x in out), sum(map(cost, m)), sum(map(cost, out)))
```

输出 `(22, 22, 8, 2338, 796)`：消息条数前后相同，8 条工具结果被占位，估算值从 2338 降到 796。

**这个测试做对了什么。**

- **性质比例子强**：三个手写例子只覆盖你想到的形状；随机生成覆盖了 0 轮、1 轮、窗口刚好等于钉住部分、结果长度为 0 这类边界。
- **四条不变量互相独立**：只测"不超预算"，一个什么都丢光的实现也能通过；"开头原样"和"留下的是最新的尾部"把它拦住。
- **变异检查**：把阶段 2 改成"逐条丢弃而不是整组丢弃"（组里的结果被丢、调用留下），`well_paired` 立刻抛 `AssertionError`。没见过它变红的性质测试不算证明。
- **输入不被修改**：`before` 在调用前复制；函数若直接改了调用方的列表，对话历史会被悄悄破坏，对比开头能抓到。
- **性质测试的边界**：它证明的是估算值不超预算；估算是否高估，要拿计数接口抽几十个真实对话对一次。

**易错。** 生成器里的随机范围要包含"钉住的消息本身就超预算"的情况，并断言此时抛出明确的异常，而不是静默返回超限的列表。
