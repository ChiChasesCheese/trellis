---
id: ai-agent-loop-stop-and-transcript
node: ai.agent-loop
type: qa
step: 1
---
## Q
模型回复 `{"text": "稍等", "tool_calls": [两个调用]}`，下一条回复是 `{"text": "", "tool_calls": []}`。循环什么时候结束？对话记录里应该有哪些条目、什么顺序？

## A
**没有 `tool_calls` 才结束；每个调用恰好一条结果，跟在发起它的助手消息后面**

- **终止判据只看 `tool_calls`**：为空就结束，哪怕 `text` 是空串，答案就是空串；带调用的那条回复里的 `text`（“稍等”）只是中间文字，不是答案；
- **记录的顺序**：用户消息；助手消息（带 `tool_calls`）；每个调用一条 `tool` 结果，按请求的顺序；再下一条助手消息；
- **每个调用都要有结果**：Claude API 要求结果紧跟在对应的 `tool_use` 之后，缺一个就会报错；失败的调用也要给一条结果，标成错误；
- **结果按请求顺序追加**，不按完成顺序；模型靠调用 ID 把结果对回调用；
- **模型拿到的是快照**：每轮传给模型的是整段记录的深拷贝，模型改它不影响循环自己的记录。

```python
import copy

def run(model, tools, question):
    msgs = [{"role": "user", "content": question}]
    while True:
        reply = model(copy.deepcopy(msgs))                       # 快照
        msgs.append({"role": "assistant", "content": reply["text"], "tool_calls": reply["tool_calls"]})
        if not reply["tool_calls"]:
            return msgs
        for c in reply["tool_calls"]:                            # 请求顺序
            msgs.append({"role": "tool", "tool_call_id": c["id"], "content": tools[c["name"]](**c["arguments"])})

replies = iter([
    {"text": "稍等", "tool_calls": [{"id": "a", "name": "t", "arguments": {"x": 1}},
                                     {"id": "b", "name": "t", "arguments": {"x": 2}}]},
    {"text": "", "tool_calls": []}])
print([(m["role"], m["content"]) for m in run(lambda msgs: next(replies), {"t": lambda x: x * 10}, "hi")])
# [('user', 'hi'), ('assistant', '稍等'), ('tool', 10), ('tool', 20), ('assistant', '')]
```

**知识点：**工具调用循环（Tool-Calling Agent Loop）
