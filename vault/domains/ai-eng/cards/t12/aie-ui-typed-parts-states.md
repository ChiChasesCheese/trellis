---
id: aie-ui-typed-parts-states
node: t12.progress-and-approvals
type: qa
step: 1
tags: [摘要]
---
## Q
**聊天界面怎么渲染工具调用 · 一条消息是一串带类型的 part**｜摘要 · 必会

一次 agent 回答里有文字、推理、几次工具调用和一个审批。界面上怎么表示？一次工具调用有哪些状态，每个状态界面要显示什么？

## A
**消息是带类型的 `parts` 数组，工具调用有 7 个状态，每个状态都要有界面分支；过程默认折叠，消息持久化，刷新后用同一份渲染代码画出来。** 根因：一条回答里文字、推理、工具、审批混在一起，当成一个字符串就没法分别表示；按 parts 渲染，新增一种 part 不会破坏旧渲染。part 类型：文字（text）、推理（reasoning）、工具调用（tool-xxx）、来源（source）、步骤分隔（step-start）、自定义数据（data-xxx）。

**工具调用状态（AI SDK 的 `part.state`）：**

```mermaid
stateDiagram-v2
  [*] --> input_streaming
  input_streaming --> input_available
  input_available --> approval_requested
  approval_requested --> approval_responded
  approval_responded --> output_available
  approval_responded --> output_denied
  input_available --> output_available
  input_available --> output_error
```

| 状态 | 含义 | 界面显示 |
|---|---|---|
| `input-streaming` | 模型还在生成参数 | 工具名加"准备中"，可显示不完整参数 |
| `input-available` | 参数完整，开始执行 | "运行中"旋转标记，带关键参数（哪个部署、哪个文件） |
| `approval-requested` | 等人批准 | 审批卡片（见下一张），**暂停显示进度** |
| `approval-responded` | 已批准或已拒绝 | "已批准"或"已拒绝"，谁、何时 |
| `output-available` | 执行完成 | "完成"，结果折叠，点开看 |
| `output-error` | 执行失败 | 红色失败加原因；agent 通常自己改参数重试 |
| `output-denied` | 批准被拒，没执行 | "未执行：用户拒绝" |

**每个状态都要处理：** 枚举要穷尽；即使工具不需批准，文档也提示 `approval-requested`、`approval-responded`、`output-denied` 要写分支，漏一个，界面在那个状态下空白。

**默认折叠：** 工具调用可能几十个，默认一行摘要（工具名、关键参数、状态、耗时），点开看输入输出；最终文字回答最显眼。

**刷新后不丢：** 消息及所有 parts（含工具状态）要持久化，加载时用同一份渲染代码画出来，进行中的流用续传接上；只存内存，刷新后对话就不完整。

**步骤分隔：** `step-start` 标每次模型调用的边界，可画成细线，让用户看出"先查日志、再读代码、然后下结论"的顺序。

<details class="pt" markdown="1"><summary>出处</summary>

AI SDK 文档《Chatbot Tool Usage》（ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage，2026-12-15 读：typed tool parts 的各个 state、穷尽状态的提示、step-start、tool call streaming）；AI SDK 文档《Chatbot Resume Streams》（页面重新加载后的恢复）

</details>
