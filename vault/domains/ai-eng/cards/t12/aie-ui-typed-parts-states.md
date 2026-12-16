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
**一条消息 = 一个 `parts` 数组，每个 part 有类型：** 文字（text）、推理（reasoning）、工具调用（tool-xxx）、来源（source）、步骤分隔（step-start）、自定义数据（data-xxx）。**按 parts 渲染，不要把消息当成一个字符串**，这样新增一种 part 不会破坏旧的渲染。

**一次工具调用的状态（AI SDK 的 `part.state`）：**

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
| `input-streaming` | 模型还在生成参数 | 工具名加"准备中"，可以显示不完整的参数 |
| `input-available` | 参数完整，开始执行 | "运行中"，一个旋转标记，带上关键参数（查哪个部署、读哪个文件） |
| `approval-requested` | 等人批准 | 审批卡片（见下一张），**暂停显示进度** |
| `approval-responded` | 已批准或已拒绝 | 简短说明"已批准"或"已拒绝"，以及是谁、何时 |
| `output-available` | 执行完成 | "完成"，结果折叠起来，点开看 |
| `output-error` | 执行失败 | 红色的失败，加错误原因；agent 通常会自己改参数重试 |
| `output-denied` | 批准被拒绝，没有执行 | "未执行：用户拒绝" |

**每个状态都要处理：** 枚举状态时要穷尽，即使这个工具不需要批准——文档明确提示 `approval-requested`、`approval-responded`、`output-denied` 这几个状态也要写出分支。漏一个分支，界面会在那个状态下空白。

**默认折叠，能展开：** 一次回答里工具调用可能有几十个。默认只显示一行摘要（工具名、关键参数、状态、耗时），用户点开才看完整输入输出。最终文字回答在最显眼的位置，过程在其下。

**刷新后不丢：** 消息及其所有 parts（含工具状态）要持久化；页面加载时用同一份渲染代码画出来，正在进行的流用续传接上。如果只在内存里保存，刷新后看到的是不完整的对话。

**步骤分隔：** `step-start` 标出每次模型调用的边界，可以画成细线，帮助用户看出"先查了日志、再读了代码、然后才下结论"的顺序。

<details class="pt" markdown="1"><summary>出处</summary>

AI SDK 文档《Chatbot Tool Usage》（ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage，2026-12-15 读：typed tool parts 的各个 state、穷尽状态的提示、step-start、tool call streaming）；AI SDK 文档《Chatbot Resume Streams》（页面重新加载后的恢复）

</details>
