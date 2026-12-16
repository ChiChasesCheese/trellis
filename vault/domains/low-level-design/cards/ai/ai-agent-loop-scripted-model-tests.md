---
id: ai-agent-loop-scripted-model-tests
node: ai.agent-loop
type: qa
step: 7
---
## Q
智能体循环要在没有真实模型、没有网络的 CI 里测。怎样做一个替身模型，测试断言什么才稳定？为什么断言对话记录的结构而不是模型说的话？

## A
**替身模型按顺序吐出事先写好的回复；测试断言对话记录的结构（谁说话、调了哪个工具、回答的是哪个调用 id），每个失败分支一个测试**

```mermaid
flowchart TD
  A["剧本：回复 1、2、…"] --> B["替身模型：逐条弹出"]
  B --> C["被测循环"]
  C --> D["对话记录"]
  D --> E["shape：只留结构"]
  E --> F["断言结构与 id 配对"]
```

```python
class Scripted:
    def __init__(self, replies): self.replies, self.seen = list(replies), []
    async def __call__(self, msgs, specs):
        self.seen.append(len(msgs))              # 记下每次看到多长的对话
        return self.replies.pop(0)               # 剧本用完再调：IndexError，立刻暴露"多调了一次"

def call(i, name, **args): return {"id": i, "name": name, "arguments": args}
def say(text="", *calls): return {"text": text, "tool_calls": list(calls)}

def shape(msgs):                                  # 谁说话、调了什么、回答的是哪个调用
    out = []
    for m in msgs:
        if m["role"] == "assistant": out.append(("assistant", [c["name"] for c in m["tool_calls"]]))
        elif m["role"] == "tool": out.append(("tool", m["tool_call_id"], m["is_error"]))
        else: out.append((m["role"],))
    return out

def well_formed(msgs):                            # 每个调用 id 恰好一条结果，顺序一致，id 不重复
    ids = [c["id"] for m in msgs if m["role"] == "assistant" for c in m["tool_calls"]]
    answers = [m["tool_call_id"] for m in msgs if m["role"] == "tool"]
    return ids == answers and len(set(ids)) == len(ids)
```

三个测试，每个失败分支一个：

```python
def run(replies, **kw):                           # 剧本交给循环并同步跑完；TOOLS 里只有一个 add(a, b) 工具
    return asyncio.run(run_agent(Scripted(replies), TOOLS, "q", **kw))

def test_happy_path():
    r = run([say("", call("c1", "add", a=1, b=2)), say("3")])
    assert shape(r["messages"]) == [("user",), ("assistant", ["add"]), ("tool", "c1", False), ("assistant", [])]
    assert r["messages"][2]["content"] == "3" and r["stop"] == "final"

def test_unknown_tool_and_bad_args_are_observations():
    bad = {"id": "c3", "name": "add", "arguments": None}        # 参数不是对象
    r = run([say("", call("c1", "nope"), call("c2", "add", a="x", b=1), bad), say("sorry")])
    assert [m["is_error"] for m in r["messages"] if m["role"] == "tool"] == [True] * 3
    assert well_formed(r["messages"]) and r["stop"] == "final"

def test_step_limit_returns_partial_work():
    r = run([say("working", call(f"c{i}", "add", a=1, b=1)) for i in range(3)], max_steps=3)
    assert r["stop"] == "max_steps" and r["text"] == "working" and well_formed(r["messages"])
```

三个都通过。

- **为什么断言结构而不是文字**：真实模型每次措辞不同，替身的文字是你自己写的，断言它只是在测你自己。结构（调用名、id 配对、`is_error`、停止原因）才是循环的契约。
- **`well_formed` 是一个通用的检查器**：任何测试里都可以对记录调一次。实测：把循环改成"出错的调用不写结果消息"，第二个测试立刻红，因为 `is_error` 列表少了三项；没见过它变红的测试不算证明。
- **一个分支一个测试**：未知工具、坏参数、超时、步数用完、没有工具调用的直接回答；一个测试里塞五种情况，红了不知道是哪一个。
- **替身不模拟智能**："模型看到错误后改正"只能在少量真实模型冒烟测试里测，不放进 CI。

**知识点：**工具调用循环（Tool-Calling Agent Loop）
