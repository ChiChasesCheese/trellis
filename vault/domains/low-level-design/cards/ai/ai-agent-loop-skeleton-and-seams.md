---
id: ai-agent-loop-skeleton-and-seams
node: ai.agent-loop
type: qa
step: 5
---
## Q
白板上写一个智能体循环（agent loop）：对话列表、模型、工具、步数上限，停下来时要说明为什么停。骨架是什么？模型和工具怎样做成可以单独替换的接缝？

## A
**一个 `for step in range(max_steps)` 循环；模型和工具各是传进来的接缝；停止原因 `stop` 是返回值的一部分**

```mermaid
flowchart TD
  A["用户消息入列"] --> B["调模型"]
  B --> C["追加助手消息"]
  C --> D{"有工具调用？"}
  D -->|"没有"| E["stop=final"]
  D -->|"有"| F["查名、校验、超时执行"]
  F --> G["每个调用一条结果"]
  G --> H{"步数用完？"}
  H -->|"没有"| B
  H -->|"是"| I["stop=max_steps"]
```

```python
async def run_agent(model, tools, prompt, *, max_steps=5, tool_timeout=1.0):
    msgs = [{"role": "user", "content": prompt}]
    for step in range(max_steps):
        reply = await model(msgs, [t["spec"] for t in tools.values()])     # 接缝 1：模型
        msgs.append({"role": "assistant", "content": reply["text"], "tool_calls": reply["tool_calls"]})
        if not reply["tool_calls"]:
            return {"stop": "final", "text": reply["text"], "messages": msgs}
        for c in reply["tool_calls"]:                                      # 每个调用恰好一条结果
            msgs.append({"role": "tool", "tool_call_id": c["id"], **await execute(tools, c, tool_timeout)})
    last = next((m["content"] for m in reversed(msgs) if m["role"] == "assistant" and m["content"]), "")
    return {"stop": "max_steps", "text": last, "messages": msgs}           # 带着已有的工作返回，并说明为什么停
```

- **步数上限放在循环结构里**：`for ... in range(max_steps)`，没有 `while True`，就没有忘记递增计数器的 bug。
- **停下来要说原因**：`stop` 区分 `final`（模型自己说完）和 `max_steps`（被截停）；截停时返回最近一条非空的助手文字，调用方可以展示"到此为止做了这些"，而不是一个异常。
- **两个接缝**：`model` 是一个函数（测试里换成剧本），`tools` 是一个字典，每项有说明和函数（测试里换成假函数）；超时是 `tool_timeout` 参数，测试里设成毫秒，不需要注入时钟。
- **最后一步的行为**：步数是模型调用次数；第 `max_steps` 次回复里的工具调用照常执行，但结果不会再给模型看，直接带着 `stop=max_steps` 返回。
- **每个调用恰好一条结果**：循环对每个 `tool_call` 追加一条 `role=tool` 的消息，带同一个调用 id；`execute(tools, call, timeout)` 负责把工具一侧的失败（未知工具、坏参数、超时、异常）也变成这条消息。

**知识点：**工具调用循环（Tool-Calling Agent Loop）
