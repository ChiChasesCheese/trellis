---
id: aie-genui-data-parts
node: t12.generative-ui
type: qa
step: 1
tags: [摘要]
---
## Q
**Generative UI · 让 agent 返回结构化数据，由客户端画组件**｜摘要 · 必会

用户问"过去一小时 5xx 比例怎么变的"。agent 用文字回答"14:05 起升到 8%"和返回一张折线图，各适合什么时候？机制上怎么把图表流到客户端？

## A
**结果天然是表格或可视化、或要交互时用组件，结论和解释用文字；agent 只产出数据，客户端按类型画组件。**

| 适合组件 | 适合文字 |
|---|---|
| 天然是表格或可视化：时间序列、日志列表、diff | 结论、解释、建议 |
| 需要交互：确认按钮、可排序的表、展开详情 | 一次性的回答，没有后续操作 |
| 数据量大，文字读不过来 | 三五句话说得清 |

**机制：工具结果 → 组件。** 模型决定调用工具（例如 `get_error_rate`），工具返回结构化数据，客户端把这个数据交给对应的前端组件渲染。AI SDK 把它叫 generative UI：把工具调用的结果连到一个组件。

**除了工具结果，还可以直接流自定义的 data part：** 帧类型是 `data-` 加你起的名字，如 `data-chart`、`data-logtable`、`data-diff`：

```
data: {"type":"data-chart","id":"chart-1","data":{"title":"5xx","points":[...],"status":"loading"}}
```

- **类型安全：** 前后端共用一份消息类型，声明每种 data part 的结构；
- **用 `id` 更新同一个 part（reconciliation，对账）：** 先发一个 `status: "loading"` 的图表占位，数据到齐后用**同一个 id** 再发一次，客户端更新那个 part，而不是追加第二张图；
- **瞬态（transient）data part：** 标记 `transient: true` 的不会进入消息历史，只通过 `onData` 回调到达客户端，适合"正在处理…"这类一次性提示；
- 普通 data part 会进入 `message.parts`，刷新后仍在。

```mermaid
flowchart TD
  A["模型决定调用工具"] --> B["工具返回结构化数据"]
  B --> C["服务端校验后发出"]
  C --> D["客户端按 type 选组件"]
  D --> E["图表 / 表格 / diff"]
  D --> F["未知类型：显示文字摘要"]
```

**分三层：** 数据（agent 产出的 JSON）、契约（schema 和版本）、组件（前端的渲染）。agent 只管数据，**不生成代码或 HTML**；样式、可访问性、交互都由你写的组件负责。这样同一份数据可以在控制台画成图，在 Slack 里退成表格或文字。

**常见的映射：** 指标 → 折线图或迷你图；日志 → 可过滤的表格，行里高亮错误；改动 → diff 视图；待批准的动作 → 带按钮的审批卡片。

<details class="pt" markdown="1"><summary>出处</summary>

AI SDK 文档《Generative User Interfaces》（ai-sdk.dev/docs/ai-sdk-ui/generative-user-interfaces，2026-12-15 读：把工具调用结果连到组件）；《Streaming Custom Data》（ai-sdk.dev/docs/ai-sdk-ui/streaming-data，2026-12-15 读：data-* 部分、类型安全的消息类型、同 id 更新、transient）；《Stream Protocols》（data-* 帧格式）

</details>
