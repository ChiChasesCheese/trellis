---
id: aie-hitl-steering-queue
node: t04.human-in-the-loop-approval-escalation
type: qa
step: 9
tags: [实践]
---
## Q
**Human-in-the-loop · 用户在 agent 运行中途改了目标或追加指示：消息怎么进循环？**｜实践 · 追问

agent 正在查"Paris 的天气"，工具调用还在跑。用户又发了一句"我说的是 Paris, Texas"。这条消息什么时候让模型看到？如果用户发的是"做完这个再帮我写测试"呢？

## A
**核心规则：运行中收到的消息先排队，在下一个 step 边界才并入对话。** 一个 step 是"一次模型调用加它触发的全部工具调用"。边界之间不改对话，原因有两个：

- 模型对一次调用的消息列表是一次性读入的，调用进行中再塞消息没有意义；
- 正在执行的工具不能被打断：写操作做一半会留下半成品（取消时同样要等写完成）。

**两类消息，语义不同：**

| 类型 | 用途 | 何时并入 |
|---|---|---|
| **steer（转向）** | 纠正或改变当前任务："我说的是 Texas" | 当前 step 结束后立即并入；若模型已经给出最终回答、但有等待中的 steer，循环再多跑一步 |
| **queue（排队）** | 当前任务做完后的后续："然后加测试" | 等模型给出不含工具调用的最终回答后，才并入，一次一条，按顺序 |

**一个可选的"打断"：** 如果当前模型调用还没产出任何文本、推理或工具调用，可以直接取消这次调用，用带上新消息的列表重做，同一个 step 号。已有输出或工具在跑，就退回到下个边界。没有输出的调用被取消后仍可能被供应商计费，而且重做不计入 step 数，所以要限制每次运行接受的打断次数并设总超时，否则用户（或一个坏客户端）可以让循环无限重做。

```python
# 示意：循环里在 step 边界取走排队消息
def drain(q: asyncio.Queue) -> list[dict]:
    msgs = []
    while not q.empty():
        msgs.append({"role": "user", "content": q.get_nowait()})
    return msgs

async def loop(model, tools, messages, steer_q, max_steps=20):
    for _ in range(max_steps):
        messages += drain(steer_q)                  # 边界：此处才并入
        resp = await model(messages)
        messages.append(resp.message)
        if not resp.tool_calls:
            if steer_q.empty():
                return resp
            continue                                # 还有等待的消息：再跑一步
        messages += await run_tools(resp.tool_calls, tools)
    raise RuntimeError("max steps")
```

```mermaid
sequenceDiagram
  participant U as 用户
  participant Q as 消息队列
  participant L as agent 循环
  L->>L: step 1：模型与工具
  U->>Q: 我说的是 Texas
  Note over L: 工具还在跑，不打断
  L->>Q: step 1 结束，取走消息
  L->>L: step 2：看到纠正
```

**几个细节：**
- 停止条件仍然适用：如果循环只允许一步，消息可能到不了，系统要返回"未送达"，由调用方改为新消息发送；
- 压缩上下文时（在每一步开始前改写消息列表的钩子，AI SDK 里叫 `prepareStep`）不能把排队消息丢掉，否则纠正悄悄消失；
- 与取消的区别：steer 是"换个做法继续"，stop 是"不要继续"。

<details class="pt" markdown="1"><summary>出处</summary>

AI SDK 文档 ai-sdk.dev/docs/agents/loop-control（Steering、Interrupting the Current Model Call、Queueing Messages；experimental 功能，2026-12-15 读）；Python 示意为本机整理

</details>
