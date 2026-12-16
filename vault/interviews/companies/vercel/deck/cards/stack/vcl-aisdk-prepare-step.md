---
id: vcl-aisdk-prepare-step
node: stack.ai-sdk
type: qa
step: 2
---
## Q
AI SDK 的 `prepareStep` 能在每一步之间改什么？怎么知道循环是怎么停的？怎样让 agent 干净地"交卷"？

## A
**`prepareStep`** 在每个 step 之前运行，返回的字段覆盖这一步的设置，什么都不返回就用初始设置：
- **`model`：** 比如前几步用便宜模型，复杂推理阶段换强模型。
- **`activeTools` + `toolChoice`：** 分阶段开放工具。例子：第 0–2 步只开 search 并设 `required`，之后只开 analyze，最后只开 summarize。`toolChoice` 还能写成指定某个工具，强制第 0 步先搜索。
- **`messages`：** 压缩上下文。返回的 messages 会成为之后所有步骤的基础，不只影响当前步；内置 `pruneMessages` 可以删旧 reasoning 和旧 tool call，文档示例在估算超过 100,000 token 时触发。
- **单步模型参数：** `temperature`、`maxOutputTokens`、`reasoning` 等，只在当前步有效，省略就回到顶层值。例：第 0 步用 `temperature: 0` 让选工具更确定。

**`stoppedBy`：** 结果、`onEnd` 回调和最后的 `finish` 流部件都带它，四个值：`model`、`stop-condition`、`tool-without-execute`、`approval`。`finishReason` 只描述最后一次模型调用，所以撞上 `isStepCount(5)` 时 `finishReason` 仍是 `tool-calls`，只有 `stoppedBy` 能区分"答完了"和"被截断了"。`WorkflowAgent` 和 `HarnessAgent`（用来直接跑 Claude Code、Codex 这类现成 harness 的 agent 类）目前不报 `stoppedBy`。

**干净交卷：** 定义一个没有 `execute` 的 `done` 工具（参数是最终答案的结构），再用 `toolChoice` 要求必须调工具。模型调到 `done` 时循环以 `tool-without-execute` 结束，你直接读它的参数当结构化结果。这正是 loop-control 文档里"Forced Tool Calling"一节写的模式：`toolChoice: 'required'` 让 agent 每一步都调工具，没有 `execute` 的 `done` 工具充当结束信号；最终答案不在 `result.text` 里，而是在 `result.staticToolCalls`（没有被执行的工具调用）里，例如读 `staticToolCalls[0]` 的 `toolName === 'done'` 和它的 `input`。

**Python 伪代码骨架**（用来在白板上讲语义，不能直接运行：`model.call`、`needs_approval`、`run_tool` 都是占位；也不是 AI SDK 的 API）：

```python
def run_agent(model, tools, messages, stop_when, prepare_step=None):
    steps = []
    while True:
        if len(steps) >= 20:                       # ToolLoopAgent 的默认步数保险丝
            return "stop-condition", steps
        cfg = prepare_step(len(steps), messages, steps) if prepare_step else {}
        msgs = cfg.get("messages", messages)       # 覆盖会保留到后续步骤
        resp = model.call(msgs, tools=cfg.get("tools", tools),
                          tool_choice=cfg.get("tool_choice"))
        steps.append(resp)
        messages = msgs + [resp.message]
        if not resp.tool_calls:
            return "model", steps
        if any(tools[c.name].execute is None for c in resp.tool_calls):
            return "tool-without-execute", steps
        if any(needs_approval(c) for c in resp.tool_calls):
            return "approval", steps
        messages += [run_tool(c) for c in resp.tool_calls]
        if any(cond(steps) for cond in stop_when):
            return "stop-condition", steps
```

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/agents/loop-control（2026-12-15 读）

</details>
