---
id: ai-agent-loop-budgets
node: ai.agent-loop
type: qa
step: 2
---
## Q
循环有两个预算：最多 `max_turns` 次模型调用，最多 `max_tool_calls` 次工具执行。最后一轮模型还在请求工具时怎么办？一次回复要的新调用超过剩余额度时，执行一部分还是都不执行？

## A
**预算在动手之前判定；轮数用完就报错，不再多调一次模型**

- **只靠模型觉得做完了不行**：模型可以一直请求工具，没有硬上限就是无限循环加无限花费；上限由代码定，模型的文字改不了它；
- **工具预算按整个回复预留**：这次回复里新的调用 ID 个数大于剩余额度，一个都不执行就抛错，不要执行一半留下“做了一部分”的状态；
- **之前已完成的批次不回滚**：它们的副作用已经发生，计数也已经用掉；
- **轮次耗尽**：最后一轮请求了工具，这一批照常处理完，再抛“model budget exceeded”，不为了“看看模型怎么说”再多调一次；
- **两个都超出**：预检在先，所以工具预算错误先于轮次预算错误；
- **预算在入口校验**：必须是精确 `int`，`True` 和 `2.0` 都拒绝，且在第一次调用模型之前。

```python
def run(model, tools, max_turns, max_calls):
    used = 0
    for _ in range(max_turns):
        reply = model()
        calls = reply["tool_calls"]
        if not calls: return "done"
        if used + len(calls) > max_calls: raise RuntimeError("tool budget exceeded")   # 先预检，再执行
        for c in calls: tools[c["name"]](**c["arguments"]); used += 1
    raise RuntimeError("model budget exceeded")                                          # 批次已处理完

seen, model_calls = [], []
def always_tools():
    model_calls.append(1)
    return {"tool_calls": [{"id": str(len(model_calls)), "name": "t", "arguments": {"x": 1}}]}
try: run(always_tools, {"t": lambda x: seen.append(x)}, max_turns=2, max_calls=8)
except RuntimeError as e: print(e, len(model_calls), len(seen))      # model budget exceeded 2 2

three = lambda: {"tool_calls": [{"id": str(i), "name": "t", "arguments": {"x": i}} for i in range(3)]}
seen.clear()
try: run(three, {"t": lambda x: seen.append(x)}, max_turns=3, max_calls=2)
except RuntimeError as e: print(e, seen)                             # tool budget exceeded []
```

**知识点：**工具调用循环（Tool-Calling Agent Loop）
