---
id: aiq-tool-anatomy
node: t04.tool-use-mcp
type: qa
step: 1
tags: [讲解]
---
## Q
**Tool · 一个工具由什么组成**｜讲解 · 必会

给 agent 定义一个工具，要写哪几部分？为什么 description 比想象的重要？

## A
**一句话：** 一个工具是一个可调用的动作，由四部分组成：name、description、输入 schema、返回约定。模型只看见这四样，靠 description 决定**选不选它、什么时候用**。

```json
{
  "name": "search_issues",
  "description": "按关键词搜索某个项目的 issue。只读。找已有问题时用；创建或修改请用 create_issue。",
  "input_schema": {
    "type": "object",
    "properties": {
      "query": {"type": "string"},
      "limit": {"type": "integer", "minimum": 1, "maximum": 50}
    },
    "required": ["query"],
    "additionalProperties": false
  }
}
```

返回约定：成功时返回什么结构；失败时返回带类型和 `retryable` 标志的错误（如 `auth_error`、`rate_limited`、`invalid_request`），这样 agent 能判断该退避重试、改参数还是放弃。

**分类：** 读工具（不改状态）可以放宽；写工具（会改外部状态）要加权限检查、确认或审批。

**Staff 层：**
- description 要写清三件事：做什么、什么时候该用而不是另一个工具、有什么副作用或限制。含糊或互相重叠的描述会让模型选错工具、不敢用，或者拼出不合法的调用。
- 工具数量有代价：每个定义占 context，50 个工具、每个约 300 token，就是 1.5 万 token 的固定开销，选择准确率也会下降。工具多时要做分组、按需加载或先检索工具。
- 返回值要精简并结构化：把整个网页或大 JSON 原样塞回去，会撑爆 context 又让模型找不到重点；返回错误时给出可操作的信息，而不是一个堆栈。
- 有副作用的工具要幂等，或接受 idempotency key，因为重试一定会发生。
